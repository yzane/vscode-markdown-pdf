// VS Code extension entry point: registers markdown-pdf commands and drives
// the markdown-to-HTML/PDF/image conversion workflow via puppeteer-core.
import * as vscode from 'vscode';
import path from 'path';
import fs from 'fs';
import os from 'os';
import * as utils from './utils';
import * as chromiumResolver from './chromium-resolver';
import * as logger from './logger';
import * as diagnostics from './diagnostics';
import { buildBrowserEnv } from './browser-env';
import { createImageEmbedder } from './embed-images';
import { installSanitizeRules } from './markdown-it-sanitize';
import { buildExportFilename, createTmpHtml, isSameFile, removeTmpHtml } from './export-files';
import hljs from 'highlight.js';
import markdownIt from 'markdown-it';
import { markdownItCheckbox } from './markdown-it-checkbox';
import { full as markdownItEmojiFull } from 'markdown-it-emoji';
import { markdownItNamedHeaders } from './markdown-it-named-headers';
import markdownItContainer from 'markdown-it-container';
import markdownItKatex from '@vscode/markdown-it-katex';
import { mathFencePlugin } from './markdown-it-math-fence';
import { mathBracketsPlugin } from './markdown-it-math-brackets';
import { renderMath } from './math-renderer';
import { createIncludeReader, resolveIncludeRoots } from './include-access';
import type { IncludeReader } from './include-access';
import { markdownItInclude } from './markdown-it-include';
import { installIncludeGuard } from './markdown-it-include-guard';
import { installFootnotes } from './markdown-it-footnotes';
import type { IncludeWarning } from './markdown-it-include';
import { installPlantuml } from './markdown-it-plantuml-markers';
import { parseFrontMatter } from './front-matter';
import { readFrontMatterSettings } from './front-matter-settings';
import type { FrontMatterProblem, FrontMatterSettings } from './front-matter-settings';
import { buildFrontMatterReport, buildIncludeReport, escapeNotificationText } from './notification-text';
import puppeteer from 'puppeteer-core';

const EXTENSION_ROOT = path.join(__dirname, '..');
let INSTALL_CHECK = false;
let extensionContext: vscode.ExtensionContext | null = null;
const CLOSE_BROWSER_TIMEOUT_MS = 5000;

/** Reads a setting: the value from the front matter if there is one, otherwise the VS Code setting. */
type SettingReader = <T>(key: string) => T | undefined;

interface DocumentSettings {
  /** The document without its front matter. */
  readonly content: string;
  readonly frontMatter: FrontMatterSettings;
  readonly read: SettingReader;
  /** Like read, but takes the VS Code setting of the folder that holds the document. */
  readonly readForResource: SettingReader;
}

function getExtensionCacheDir(): string {
  if (!extensionContext) {
    return '';
  }

  if (extensionContext.globalStorageUri && extensionContext.globalStorageUri.fsPath) {
    return extensionContext.globalStorageUri.fsPath;
  }

  if (extensionContext.globalStoragePath) {
    return extensionContext.globalStoragePath;
  }

  return '';
}

/** Reads markdown-pdf.chromium.autoDownload (default: true). */
function getAutoDownload(): boolean {
  const chromium = vscode.workspace.getConfiguration('markdown-pdf')['chromium'];
  if (chromium && typeof chromium === 'object' && typeof chromium.autoDownload === 'boolean') {
    return chromium.autoDownload;
  }
  return true;
}

/** Collects a host environment snapshot for diagnostics. */
function collectEnvironment(): diagnostics.EnvironmentInfo {
  return {
    extensionVersion: extensionContext?.extension.packageJSON.version ?? 'unknown',
    vscodeVersion: vscode.version,
    platform: process.platform,
    osRelease: os.release(),
    arch: process.arch,
    nodeVersion: process.version,
    puppeteerCoreVersion: chromiumResolver.getPuppeteerCoreVersion(),
    expectedChromeBuildId: chromiumResolver.getExpectedBuildId(),
  };
}

/** Outputs an environment snapshot and current settings to the channel, then reveals it. */
function outputDiagnostics(): void {
  const env = collectEnvironment();
  const homeDir = os.homedir();
  const config = vscode.workspace.getConfiguration('markdown-pdf');
  logger.logInfo(diagnostics.buildEnvironmentBlock(env));
  logger.logInfo([
    '--- Settings ---',
    'type: ' + JSON.stringify(config['type']),
    'sanitize: ' + (config['sanitize'] || 'gfm'),
    'executablePath: ' + diagnostics.orNotSet(diagnostics.maskHomePath(config['executablePath'] || '', homeDir)),
    'chromium.autoDownload: ' + String(getAutoDownload()),
    'outputDirectory: ' + diagnostics.orNotSet(diagnostics.maskHomePath(config['outputDirectory'] || '', homeDir)),
  ].join('\n'));
  logger.showLog();
}

/** Activates the extension: registers markdown-pdf commands and wires the convert-on-save handler. */
export function activate(context: vscode.ExtensionContext): void {
  extensionContext = context;
  logger.initializeLogger(
    context,
    () => vscode.window.createOutputChannel('Markdown PDF', { log: true })
  );
  init();

  const commands = [
    vscode.commands.registerCommand('extension.markdown-pdf.settings', async function () { await markdownPdf('settings'); }),
    vscode.commands.registerCommand('extension.markdown-pdf.pdf', async function () { await markdownPdf('pdf'); }),
    vscode.commands.registerCommand('extension.markdown-pdf.html', async function () { await markdownPdf('html'); }),
    vscode.commands.registerCommand('extension.markdown-pdf.png', async function () { await markdownPdf('png'); }),
    vscode.commands.registerCommand('extension.markdown-pdf.jpeg', async function () { await markdownPdf('jpeg'); }),
    vscode.commands.registerCommand('extension.markdown-pdf.all', async function () { await markdownPdf('all'); }),
    vscode.commands.registerCommand('extension.markdown-pdf.diagnostics', outputDiagnostics),
  ];
  commands.forEach(function (command) {
    context.subscriptions.push(command);
  });

  const isConvertOnSave = vscode.workspace.getConfiguration('markdown-pdf')['convertOnSave'];
  if (isConvertOnSave) {
    const disposable_onsave = vscode.workspace.onDidSaveTextDocument(function () { markdownPdfOnSave(); });
    context.subscriptions.push(disposable_onsave);
  }
}

// this method is called when your extension is deactivated
/** Deactivates the extension. Currently a no-op; kept for VS Code API compatibility. */
export function deactivate(): void {
}

async function markdownPdf(option_type: string, isOnSave = false): Promise<void> {

  try {

    // check active window
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      logger.logWarn('Export aborted: no active editor.');
      vscode.window.showWarningMessage('No active Editor!');
      return;
    }

    // check markdown mode
    const mode = editor.document.languageId;
    if (mode != 'markdown') {
      logger.logWarn('Export aborted: active document is not markdown (languageId=' + mode + ').');
      vscode.window.showWarningMessage('It is not a markdown mode!');
      return;
    }

    const uri = editor.document.uri;
    const mdfilename = uri.fsPath;
    if (!utils.isExistsPath(mdfilename)) {
      if (editor.document.isUntitled) {
        logger.logWarn('Export aborted: document is untitled (unsaved).');
        vscode.window.showWarningMessage('Please save the file!');
        return;
      }
      logger.logWarn('Export aborted: cannot resolve a local file path for ' + uri.toString());
      vscode.window.showWarningMessage(
        'Cannot determine the file path. Virtual or remote workspaces (e.g. Azure DevOps) are not supported. Save the file to a local folder.'
      );
      return;
    }

    const types_format = ['html', 'pdf', 'png', 'jpeg'];
    let filename = '';
    const types = utils.resolveExportTypes(option_type, vscode.workspace.getConfiguration('markdown-pdf')['type']);
    if (types === null) {
      reportError({ operation: 'Unsupported output format. Supported: html, pdf, png, jpeg.', where: 'markdownPdf()', context: 'type guard #1 (resolveExportTypes returned null)' });
      return;
    }

    // convert and export markdown to pdf, html, png, jpeg
    if (types && Array.isArray(types) && types.length > 0) {
      const sanitizeMode = (vscode.workspace.getConfiguration('markdown-pdf')['sanitize'] || 'gfm') as utils.SanitizeMode;
      let sanitizeReport: utils.SanitizeReport = { removedElements: [], strippedAttributes: [] };
      let embedWarnings: readonly string[] = [];
      let includeWarnings: readonly IncludeWarning[] = [];
      let frontMatterProblems: readonly FrontMatterProblem[] = [];
      const env = collectEnvironment();
      const homeDir = os.homedir();
      for (let i = 0; i < types.length; i++) {
        const type = types[i];
        if (types_format.indexOf(type) >= 0) {
          filename = buildExportFilename(mdfilename, type);
          const settings = readDocumentSettings(editor.document.getText(), uri);
          if (!settings) {
            // Already reported. The other types would fail in the same way.
            break;
          }
          frontMatterProblems = settings.frontMatter.problems;
          const ctx: diagnostics.ConvertContext = {
            sourceFile: mdfilename,
            outputType: type,
            executablePath: vscode.workspace.getConfiguration('markdown-pdf')['executablePath'] || '',
            autoDownload: getAutoDownload(),
            outputDirectory: vscode.workspace.getConfiguration('markdown-pdf')['outputDirectory'] || '',
            sanitize: sanitizeMode,
          };
          logger.logInfo(diagnostics.buildStartDiagnostics(env, ctx, homeDir));
          if (settings.frontMatter.values.size > 0) {
            logger.logInfo('Front matter settings: ' + [...settings.frontMatter.values.keys()].join(', '));
          }
          const converted = convertMarkdownToHtml(mdfilename, type, settings, uri, ctx, homeDir);
          if (!converted) {
            // convertMarkdownToHtml already logged the failure and showed an error toast.
            // Skip this type instead of exporting a file with garbage content: makeHtml()
            // would wrap an undefined body into the template (rendering the literal string
            // "undefined"), which is not undefined and would slip past exportPdf()'s guard.
            continue;
          }
          // These are identical across export types (same source + mode); keep the latest.
          sanitizeReport = converted.report;
          includeWarnings = converted.includeWarnings;
          // Only the html export produces these, so collect them across export types.
          embedWarnings = [...embedWarnings, ...converted.embedWarnings];
          const html = makeHtml(converted.html, converted.lockDiagramStyles, settings, uri, ctx, homeDir);
          if (html === undefined) {
            // makeHtml already logged the failure and showed an error toast. Skip this type.
            continue;
          }
          await exportPdf(html, filename, type, uri, ctx, homeDir);
        } else {
          reportError({ operation: 'Unsupported output format. Supported: html, pdf, png, jpeg.', where: 'markdownPdf()', context: 'type guard #2 (unexpected type "' + type + '")' });
          return;
        }
      }
      // One notification per invocation, after all export types are processed.
      notifySanitize(sanitizeReport, sanitizeMode, isOnSave);
      notifyEmbedWarnings(embedWarnings, isOnSave);
      notifyIncludeWarnings(includeWarnings, isOnSave);
      notifyFrontMatter(frontMatterProblems, isOnSave);
    } else {
      reportError({ operation: 'Unsupported output format. Supported: html, pdf, png, jpeg.', where: 'markdownPdf()', context: 'type guard #3 (empty types)' });
      return;
    }
  } catch (error) {
    reportError({ operation: EXPORT_FAILED_MSG, where: 'markdownPdf()', error });
  }
}

function markdownPdfOnSave(): void {
  try {
    const editor = vscode.window.activeTextEditor;
    const mode = editor!.document.languageId;
    if (mode != 'markdown') {
      return;
    }
    if (!isMarkdownPdfOnSaveExclude()) {
      markdownPdf('settings', true);
    }
  } catch (error) {
    reportError({ operation: EXPORT_FAILED_MSG, where: 'markdownPdfOnSave()', error });
  }
}

function isMarkdownPdfOnSaveExclude(): boolean | undefined {
  try {
    const editor = vscode.window.activeTextEditor;
    const filename = path.basename(editor!.document.fileName);
    const patterns = vscode.workspace.getConfiguration('markdown-pdf')['convertOnSaveExclude'] || '';
    return utils.isExcludeFile(filename, patterns);
  } catch (error) {
    reportError({ operation: GENERIC_ERROR_MSG, where: 'isMarkdownPdfOnSaveExclude()', error });
  }
}

/** Lists the values that package.json allows for markdown-pdf.highlightStyle. */
function getHighlightStyles(): readonly string[] {
  const properties = extensionContext?.extension.packageJSON.contributes?.configuration?.properties;
  const choices = properties?.['markdown-pdf.highlightStyle']?.enum;
  return Array.isArray(choices) ? choices : [];
}

function createSettingReader(values: ReadonlyMap<string, unknown>, config: vscode.WorkspaceConfiguration): SettingReader {
  return <T>(key: string) => (values.has(key) ? values.get(key) as T : config.get<T>(key));
}

/** Splits off the front matter and checks its settings. Reports invalid YAML and returns undefined. */
function readDocumentSettings(text: string, uri: vscode.Uri): DocumentSettings | undefined {
  let parsed: ReturnType<typeof parseFrontMatter>;
  try {
    parsed = parseFrontMatter(text);
  } catch (error) {
    reportError({ operation: 'The front matter could not be read as YAML. The file was not generated.', where: 'readDocumentSettings()', error });
    return undefined;
  }
  const config = vscode.workspace.getConfiguration('markdown-pdf');
  const frontMatter = readFrontMatterSettings(parsed.data, {
    sanitizeMode: (config['sanitize'] || 'gfm') as utils.SanitizeMode,
    highlightStyles: getHighlightStyles(),
  });
  return {
    content: parsed.content,
    frontMatter,
    read: createSettingReader(frontMatter.values, config),
    readForResource: createSettingReader(frontMatter.values, vscode.workspace.getConfiguration('markdown-pdf', uri)),
  };
}

/** Lets a document include files from its workspace folder and from the folders in the user's setting. */
function createDocumentIncludeReader(filename: string, uri: vscode.Uri, homeDir: string): IncludeReader {
  const folder = vscode.workspace.getWorkspaceFolder(uri);
  // The path of a folder on another file system means something else here.
  const isSameFileSystem = folder?.uri.scheme === uri.scheme && folder.uri.authority === uri.authority;
  const { roots, ignored } = resolveIncludeRoots({
    documentPath: filename,
    workspaceFolder: isSameFileSystem ? folder.uri.fsPath : undefined,
    additionalFolders: vscode.workspace.getConfiguration('markdown-pdf')['markdown-it-include']['additionalFolders'],
    homeDir,
  });
  ignored.forEach(function (entry) {
    logger.logWarn('Ignored an entry of markdown-pdf.markdown-it-include.additionalFolders that is not an existing folder given as an absolute or ~/ path: ' + diagnostics.maskHomePath(entry, homeDir));
  });
  return createIncludeReader({ documentPath: filename, roots });
}

/*
 * convert markdown to html (markdown-it)
 */
// ctx/homeDir are used only in the catch block(s) to add diagnostic context to error logs.
function convertMarkdownToHtml(
  filename: string,
  type: string,
  settings: DocumentSettings,
  uri: vscode.Uri,
  ctx: diagnostics.ConvertContext,
  homeDir: string
): {
  html: string;
  report: utils.SanitizeReport;
  embedWarnings: readonly string[];
  includeWarnings: readonly IncludeWarning[];
  lockDiagramStyles: boolean;
} | undefined {
  const { read } = settings;
  let statusbarmessage: vscode.Disposable | undefined;

  try {
    try {
      statusbarmessage = vscode.window.setStatusBarMessage('$(markdown) Converting (convertMarkdownToHtml) ...');
      const breaks = read<boolean>('breaks');
      const md = markdownIt(utils.buildMarkdownItOptions({
        breaks: breaks,
        hljs: hljs,
        escapeHtml: markdownIt().utils.escapeHtml,
      }) as markdownIt.Options);

      // Settings are not type-checked, so a string such as "false" must not enable embedding.
      const embedImages = type === 'html' && read('embedImages') === true;
      const imageEmbedder = embedImages ? createImageEmbedder(filename) : undefined;

      // convert the img src of the markdown
      const defaultRender = md.renderer.rules.image;
      md.renderer.rules.image = function (tokens, idx, options, env, self) {
        const token = tokens[idx];
        const href = token.attrs![token.attrIndex('src')][1];
        const transformedHref = utils.transformImageHref(href, type, filename, imageEmbedder);
        token.attrs![token.attrIndex('src')][1] = transformedHref;
        return defaultRender!(tokens, idx, options, env, self);
      };

      const sanitizeMode = (vscode.workspace.getConfiguration('markdown-pdf')['sanitize'] || 'gfm') as utils.SanitizeMode;
      const sanitizeReport: utils.SanitizeReport = { removedElements: [], strippedAttributes: [] };
      const transformHtml = function (h: string) { return utils.transformHtmlBlock(h, filename, imageEmbedder); };
      installSanitizeRules(
        md,
        sanitizeMode,
        sanitizeReport,
        type !== 'html' || imageEmbedder ? transformHtml : undefined,
        imageEmbedder ? transformHtml : undefined,
      );

      // checkbox
      md.use(markdownItCheckbox);

      // emoji
      const emoji_f = read<boolean>('emoji');
      if (emoji_f) {
        const emojies_defs = JSON.parse(utils.readFile(path.join(EXTENSION_ROOT, 'data', 'emoji.json')) as string);
        const emojiOptions = {
          defs: emojies_defs
        };
        md.use(markdownItEmojiFull, emojiOptions);
        md.renderer.rules.emoji = function (token, idx) {
          const emoji = token[idx].markup;
          const emojipath = path.join(EXTENSION_ROOT, 'node_modules', 'emoji-images', 'pngs', emoji + '.png');
          const emojidata = utils.readFile(emojipath, null).toString('base64');
          return utils.buildEmojiTag(emoji, emojidata);
        };
      }

      // toc via the local named-headers plugin
      const tocOptions = {
        slugify: utils.Slug
      };
      md.use(markdownItNamedHeaders, tocOptions);

      // markdown-it-container
      // https://github.com/markdown-it/markdown-it-container
      md.use(markdownItContainer, '', utils.buildContainerRenderer());

      // Include markdown fragment files with :[alt-text](relative-path-to-file.md) syntax
      // https://talk.commonmark.org/t/transclusion-or-including-sub-documents-for-reuse/270/13
      const includeWarnings: IncludeWarning[] = [];
      const onIncludeWarning = function (warning: IncludeWarning) { includeWarnings.push(warning); };
      const includeState = read<boolean>('markdown-it-include.enable')
        ? markdownItInclude(md, {
          reader: createDocumentIncludeReader(filename, uri, homeDir),
          onWarning: onIncludeWarning,
        })
        : undefined;
      // Without sanitizing, scripts run and could read the included text anyway.
      const guardedState = sanitizeMode !== 'none' ? includeState : undefined;
      if (guardedState) {
        installIncludeGuard(md, { hasExpanded: guardedState.hasExpanded, onWarning: onIncludeWarning });
      }

      // Footnotes. Without include, the whole document is one file.
      installFootnotes(md, { getFileChain: includeState?.getFileChain ?? (() => [filename]) });

      // PlantUML
      // https://github.com/gmunguia/markdown-it-plantuml
      const plantumlSettings = {
        settingsOpenMarker: vscode.workspace.getConfiguration('markdown-pdf')['plantumlOpenMarker'] || '',
        settingsCloseMarker: vscode.workspace.getConfiguration('markdown-pdf')['plantumlCloseMarker'] || '',
        server: vscode.workspace.getConfiguration('markdown-pdf')['plantumlServer'] || ''
      };
      const plantumlOptions = utils.buildPlantumlOptions({
        ...plantumlSettings,
        frontmatterOpenMarker: read('plantumlOpenMarker'),
        frontmatterCloseMarker: read('plantumlCloseMarker'),
      });
      installPlantuml(md, {
        document: plantumlOptions,
        included: utils.buildPlantumlOptions({
          ...plantumlSettings,
          frontmatterOpenMarker: undefined,
          frontmatterCloseMarker: undefined,
        }),
        isInsideInclude: function () { return includeState?.isInsideInclude() ?? false; },
        withoutIncludes: function (run) { return includeState ? includeState.withoutIncludes(run) : run(); },
      });

      // Math rendering via KaTeX
      // https://github.com/microsoft/vscode-markdown-it-katex (same plugin as VS Code's built-in Markdown Math)
      const mathEnabled = read<boolean>('math.enabled') ?? true;
      // The front matter adds macros to those of the settings and does not replace them.
      const mathMacrosSettings = vscode.workspace.getConfiguration('markdown-pdf').get<object>('math.katex.macros') || {};
      const mathMacrosFrontmatter = settings.frontMatter.values.get('math.katex.macros') || {};
      const mathMacros: Record<string, string> = {};
      for (const [k, v] of [...Object.entries(mathMacrosSettings), ...Object.entries(mathMacrosFrontmatter)]) {
        if (typeof v === 'string') { mathMacros[k] = v; }
      }
      if (mathEnabled) {
        md.use(markdownItKatex, { enableBareBlocks: true, enableMathBlockInHtml: false });
        md.use(mathBracketsPlugin);
        // Route delimiter-path math tokens through renderMath(). Inline \[...\]
        // tokens carry markup '\\[' and must render as display math; all other
        // math_inline tokens render inline.
        md.renderer.rules.math_inline = function (tokens, idx) {
          const token = tokens[idx];
          const displayMode = token.markup === '\\[';
          return renderMath(token.content, displayMode, { macros: mathMacros });
        };
        md.renderer.rules.math_block = function (tokens, idx) {
          return renderMath(tokens[idx].content, true, { macros: mathMacros });
        };
        md.use(mathFencePlugin, { macros: mathMacros });
      }

      // ```plantuml fenced code blocks render as PlantUML diagrams alongside the
      // @startuml/@enduml block syntax handled by markdown-it-plantuml above.
      const defaultFenceRenderer = md.renderer.rules.fence;
      md.renderer.rules.fence = function (tokens, idx, options, env, self) {
        const token = tokens[idx];
        if (token.info.trim().toLowerCase() === 'plantuml') {
          return utils.buildPlantumlImgTag(token.content, plantumlOptions.server);
        }
        if (defaultFenceRenderer) {
          return defaultFenceRenderer(tokens, idx, options, env, self);
        }
        return self.renderToken(tokens, idx, options);
      };

      statusbarmessage.dispose();
      const html = md.render(settings.content);

      return {
        html: html,
        report: sanitizeReport,
        embedWarnings: imageEmbedder?.getWarnings() ?? [],
        includeWarnings,
        lockDiagramStyles: guardedState?.hasExpanded() ?? false,
      };

    } catch (error) {
      if (statusbarmessage) {
        statusbarmessage.dispose();
      }
      reportError({ operation: 'Failed to convert Markdown to HTML.', where: 'convertMarkdownToHtml()', error, context: diagnostics.buildContextSummary(ctx, homeDir), classify: true });
    }
  } catch (error) {
    if (statusbarmessage) {
      statusbarmessage.dispose();
    }
    reportError({ operation: 'Failed to convert Markdown to HTML.', where: 'convertMarkdownToHtml()', error, context: diagnostics.buildContextSummary(ctx, homeDir), classify: true });
  }
}

/*
 * make html
 */
// ctx/homeDir are used only in the catch block(s) to add diagnostic context to error logs.
function makeHtml(
  data: string | undefined,
  lockDiagramStyles: boolean,
  settings: DocumentSettings,
  uri: vscode.Uri,
  ctx: diagnostics.ConvertContext,
  homeDir: string
): string | undefined {
  try {
    // read styles
    let style = '';
    style += readStyles(uri, data, settings);

    // get title
    const title = path.basename(uri.fsPath);

    // read template
    const filename = path.join(EXTENSION_ROOT, 'template', 'template.html');
    const template = utils.readFile(filename);

    // read mermaid javascripts
    // compile template
    const view = utils.buildHtmlViewData({
      content: data as string,
      title: title,
      style: style,
      mermaidServer: vscode.workspace.getConfiguration('markdown-pdf')['mermaidServer'] || '',
      lockDiagramStyles: lockDiagramStyles
    });
    return utils.renderTemplate(template as string, view);
  } catch (error) {
    reportError({ operation: 'Failed to build the HTML document.', where: 'makeHtml()', error, context: diagnostics.buildContextSummary(ctx, homeDir), classify: true });
  }
}

/*
 * export a html to a html file
 */
function exportHtml(data: string, filename: string): void {
  fs.writeFile(filename, data, 'utf-8', function (error) {
    if (error) {
      reportError({ operation: 'Failed to write the HTML file.', where: 'exportHtml()', error, classify: true });
      return;
    }
  });
}

/*
 * export a html to a pdf file (html-pdf)
 */
function exportPdf(
  data: string | undefined,
  filename: string,
  type: string,
  uri: vscode.Uri,
  ctx: diagnostics.ConvertContext,
  homeDir: string
): Thenable<void> {
  if (data === undefined) {
    // The HTML pipeline failed upstream (already logged + toasted). Callers skip on
    // undefined too; this is a defensive backstop so exportPdf can never write a file
    // with undefined/garbage content.
    return Promise.resolve();
  }
  const StatusbarMessageTimeout = vscode.workspace.getConfiguration('markdown-pdf')['StatusbarMessageTimeout'];
  vscode.window.setStatusBarMessage('');
  const exportFilename = getOutputDir(filename, uri);

  if (!exportFilename) {
    return Promise.resolve();  // getOutputDir already showed an error toast
  }
  ctx.outputPath = exportFilename;
  // A failed check never counts as "another file". Reporting it here lets the other types run.
  try {
    if (isSameFile(uri.fsPath, exportFilename)) {
      reportError({ operation: 'The output file is the same as the source file. The file was not generated.', where: 'exportPdf()' });
      return Promise.resolve();
    }
  } catch (error) {
    reportError({ operation: 'Failed to export ' + type + '.', where: 'exportPdf()', error, context: diagnostics.buildContextSummary(ctx, homeDir), classify: true });
    return Promise.resolve();
  }
  logger.logInfo('Output: ' + diagnostics.maskHomePath(exportFilename, homeDir));

  return vscode.window.withProgress({
    location: vscode.ProgressLocation.Notification,
    title: '[Markdown PDF]: Exporting (' + type + ') ...'
    }, async () => {
      let tmpfilename: string | undefined;
      let browser: Awaited<ReturnType<typeof puppeteer.launch>> | undefined;

      try {
        // export html
        if (type == 'html') {
          exportHtml(data, exportFilename as string);
          vscode.window.setStatusBarMessage('$(markdown) ' + exportFilename, StatusbarMessageTimeout);
          return;
        }

        // create temporary file
        try {
          tmpfilename = await createTmpHtml(uri.fsPath, data);
        } catch (error) {
          // No classify: its advice about outputDirectory does not move this file.
          reportError({
            operation: 'Could not create a temporary HTML file next to the Markdown file. Check that the folder is writable and has free space.',
            where: 'exportPdf()',
            error,
            context: diagnostics.buildContextSummary(ctx, homeDir),
          });
          return;
        }
        const cacheDir = getExtensionCacheDir();
        const userExecPath = vscode.workspace.getConfiguration('markdown-pdf')['executablePath'] || '';
        const resolution = await chromiumResolver.resolveChromiumPath(userExecPath, cacheDir, {
          autoDownload: getAutoDownload()
        });
        if (!resolution.ok) {
          switch (resolution.reason) {
            case 'autodownload-disabled':
              reportError({
                operation: AUTO_DOWNLOAD_DISABLED_MSG,
                where: 'exportPdf()',
                action: { kind: 'settings', query: '@id:markdown-pdf.chromium.autoDownload', label: 'Open Settings' },
              });
              break;
            case 'network':
              reportError({
                operation: 'Could not download Chromium (network error). '
                  + 'If you are behind a proxy, set http.proxy and restart VS Code.',
                where: 'exportPdf()',
                action: { kind: 'settings', query: '@id:http.proxy', label: 'Open Settings' },
              });
              break;
            case 'download-failed':
              reportError({
                operation: 'Could not obtain Chromium. See the setup guide.',
                where: 'exportPdf()',
                action: { kind: 'url', url: 'https://github.com/yzane/vscode-markdown-pdf#chromium', label: 'Learn More' },
              });
              break;
          }
          return;
        }
        const launchOptions = {
          executablePath: resolution.path,
          env: buildBrowserEnv(process.env, process.platform),
          args: ['--lang=' + vscode.env.language, '--no-sandbox', '--disable-setuid-sandbox']
          // Setting Up Chrome Linux Sandbox
          // https://github.com/puppeteer/puppeteer/blob/master/docs/troubleshooting.md#setting-up-chrome-linux-sandbox
        };
        ctx.resolvedChromiumPath = resolution.path;
        ctx.chromiumSource = resolution.source;
        logger.logInfo('Chromium: ' + diagnostics.maskHomePath(resolution.path, homeDir) + ' (source: ' + resolution.source + ')');
        browser = await puppeteer.launch(launchOptions);
        const page = await browser.newPage();
        // PDF/image rendering is headless with no user to answer JS dialogs; auto-dismiss
        // them so a script calling alert/confirm/prompt/beforeunload cannot hang the export.
        page.on('dialog', async function (dialog) {
          const info = '(' + dialog.type() + '): ' + dialog.message();
          try {
            await dialog.dismiss();
            logger.logWarn('Dismissed a blocking dialog during rendering ' + info);
          } catch (error) {
            // dismiss() can reject if the dialog was already handled or the page closed;
            // swallow it (logged) so the handler never produces an unhandled rejection.
            logger.logWarn('Failed to dismiss a blocking dialog during rendering ' + info + ' - ' + (error instanceof Error ? error.message : String(error)));
          }
        });
        await page.setDefaultTimeout(0);
        await page.goto(vscode.Uri.file(tmpfilename).toString(), { waitUntil: 'networkidle0' });
        // generate pdf
        // https://github.com/GoogleChrome/puppeteer/blob/master/docs/api.md#pagepdfoptions
        if (type == 'pdf') {
          const pdfConfig = {
            path: exportFilename as string,
            width: vscode.workspace.getConfiguration('markdown-pdf', uri)['width'] || '',
            height: vscode.workspace.getConfiguration('markdown-pdf', uri)['height'] || '',
            format: vscode.workspace.getConfiguration('markdown-pdf', uri)['format'] || 'A4',
            orientation: vscode.workspace.getConfiguration('markdown-pdf', uri)['orientation'] || '',
            scale: vscode.workspace.getConfiguration('markdown-pdf', uri)['scale'],
            displayHeaderFooter: vscode.workspace.getConfiguration('markdown-pdf', uri)['displayHeaderFooter'],
            headerTemplate: vscode.workspace.getConfiguration('markdown-pdf', uri)['headerTemplate'] || '',
            footerTemplate: vscode.workspace.getConfiguration('markdown-pdf', uri)['footerTemplate'] || '',
            printBackground: vscode.workspace.getConfiguration('markdown-pdf', uri)['printBackground'],
            pageRanges: vscode.workspace.getConfiguration('markdown-pdf', uri)['pageRanges'] || '',
            margin: {
              top: vscode.workspace.getConfiguration('markdown-pdf', uri)['margin']['top'] || '',
              right: vscode.workspace.getConfiguration('markdown-pdf', uri)['margin']['right'] || '',
              bottom: vscode.workspace.getConfiguration('markdown-pdf', uri)['margin']['bottom'] || '',
              left: vscode.workspace.getConfiguration('markdown-pdf', uri)['margin']['left'] || ''
            },
          };
          const pdfOptions = utils.buildPdfOptions(pdfConfig);
          await page.pdf(pdfOptions);
        }

        // generate png and jpeg
        // https://github.com/GoogleChrome/puppeteer/blob/master/docs/api.md#pagescreenshotoptions
        if (type == 'png' || type == 'jpeg') {
          const imageOptions = utils.buildImageOptions({
            path: exportFilename as string,
            type: type,
            quality: vscode.workspace.getConfiguration('markdown-pdf')['quality'] || 100,
            clip: {
              x: vscode.workspace.getConfiguration('markdown-pdf')['clip']['x'] || null,
              y: vscode.workspace.getConfiguration('markdown-pdf')['clip']['y'] || null,
              width: vscode.workspace.getConfiguration('markdown-pdf')['clip']['width'] || null,
              height: vscode.workspace.getConfiguration('markdown-pdf')['clip']['height'] || null,
            },
            omitBackground: vscode.workspace.getConfiguration('markdown-pdf')['omitBackground'],
          });
          await page.screenshot(imageOptions);
        }

        vscode.window.setStatusBarMessage('$(markdown) ' + exportFilename, StatusbarMessageTimeout);
      } catch (error) {
        reportError({ operation: 'Failed to export ' + type + '.', where: 'exportPdf()', error, context: diagnostics.buildContextSummary(ctx, homeDir), classify: true });
      } finally {
        if (browser) {
          try {
            const closeResult = await utils.awaitWithTimeout(browser.close(), CLOSE_BROWSER_TIMEOUT_MS);
            if (closeResult.timedOut) {
              logger.logWarn('Timed out while closing Chromium after export; continuing so the progress notification can finish.');
            }
          } catch (error) {
            logger.logWarn('Failed to close Chromium after export: ' + logger.formatError(error));
          }
        }

        const debug = vscode.workspace.getConfiguration('markdown-pdf')['debug'] || false;
        if (tmpfilename && debug) {
          logger.logInfo('Temporary HTML kept: ' + diagnostics.maskHomePath(tmpfilename, homeDir));
        } else if (tmpfilename) {
          try {
            await removeTmpHtml(tmpfilename);
          } catch (error) {
            logger.logWarn('Failed to delete temporary HTML after export: ' + logger.formatError(error));
          }
        }
      }
    } // async
  ); // vscode.window.withProgress
}

function getOutputDir(filename: string, resource: vscode.Uri | undefined): string | undefined {
  try {
    if (resource === undefined) {
      return filename;
    }
    const outputDirectory = vscode.workspace.getConfiguration('markdown-pdf')['outputDirectory'] || '';
    const outputDirectoryRelativePathFile = vscode.workspace.getConfiguration('markdown-pdf')['outputDirectoryRelativePathFile'];
    const root = vscode.workspace.getWorkspaceFolder(resource);
    const result = utils.resolveOutputDir(
      filename,
      outputDirectory,
      outputDirectoryRelativePathFile,
      resource.fsPath,
      root ? root.uri.fsPath : undefined
    );

    if (result === null) {
      reportError({
        operation: 'The output directory does not exist: ' + escapeNotificationText(outputDirectory),
        where: 'getOutputDir()',
        action: { kind: 'settings', query: '@id:markdown-pdf.outputDirectory', label: 'Open Settings' },
      });
      return;
    }

    if (outputDirectory.indexOf('~') === 0) {
      mkdir(outputDirectory.replace(/^~/, os.homedir()));
    } else if (outputDirectory.length > 0 && !path.isAbsolute(outputDirectory)) {
      mkdir(path.dirname(result));
    }

    return result;
  } catch (error) {
    reportError({ operation: EXPORT_FAILED_MSG, where: 'getOutputDir()', error });
  }
}

function mkdir(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

function readStyles(uri: vscode.Uri, htmlBody: string | undefined, { read, frontMatter }: DocumentSettings): string | undefined {
  try {
    const includeDefaultStyles = read<boolean>('includeDefaultStyles') ?? false;
    const highlightStyle = read<string>('highlightStyle') || '';
    const highlight = read<boolean>('highlight') ?? false;
    const markdownStyles = vscode.workspace.getConfiguration('markdown')['styles'] || [];
    const markdownPdfStyles = read<string[]>('styles') || '';
    const stylesInline = read<boolean>('stylesInline');

    let style = utils.buildStyleTags({
      includeDefaultStyles: includeDefaultStyles,
      highlight: highlight,
      highlightStyle: highlightStyle,
      markdownStyles: markdownStyles,
      markdownPdfStyles: markdownPdfStyles,
      stylesInline: stylesInline,
      // The document may come with a link named .css that leads to another file.
      requireCssFile: ['styles', 'stylesRelativePathFile'].some((key) => frontMatter.values.has(key)),
      baseDir: EXTENSION_ROOT,
      onMissingHighlightStyle: function (requestedStyle: string, resolvedStyle: string) {
        vscode.window.showWarningMessage(
          'The configured markdown-pdf.highlightStyle "' + escapeNotificationText(requestedStyle) +
          '" is no longer supported. Falling back to "' + escapeNotificationText(resolvedStyle) +
          '". See https://github.com/yzane/vscode-markdown-pdf#markdown-pdfhighlightstyle for available styles.'
        );
      },
      resolveHrefFn: function (href: string) {
        return fixHref(uri, href, read) || '';
      },
    }) || '';

    // Inline KaTeX CSS with data: URI fonts only when the body actually
    // contains KaTeX output. This keeps unrelated documents small and avoids
    // regenerating every existing snapshot just because math support shipped.
    if (htmlBody && htmlBody.includes('class="katex')) {
      style += utils.buildKatexStyleTag(EXTENSION_ROOT);
    }

    return style;
  } catch (error) {
    reportError({ operation: EXPORT_FAILED_MSG, where: 'readStyles()', error });
  }
}

/*
 * Resolves a stylesheet href from the settings or the front matter via utils.resolveHref().
 * URLs (http/https/data) are kept as written. Local paths become file://
 * URLs: absolute paths and paths starting with ~ point to that location,
 * relative paths are resolved against the workspace folder or the Markdown
 * file.
 *
 * Originally based on fixHref() in VS Code's Markdown preview:
 * https://github.com/Microsoft/vscode/blob/0c47c04e85bc604288a288422f0a7db69302a323/extensions/markdown-language-features/src/features/previewContentProvider.ts#L95
 * VS Code itself now returns http:, https: and file: values unchanged and
 * escapes the attribute value.
 */
function fixHref(resource: vscode.Uri, href: string, read: SettingReader): string | undefined {
  try {
    if (!href) {
      return href;
    }

    const stylesRelativePathFile = read<boolean>('stylesRelativePathFile');
    const root = vscode.workspace.getWorkspaceFolder(resource);
    return utils.resolveHref(href, resource.fsPath, stylesRelativePathFile, root ? root.uri.fsPath : undefined) ?? undefined;
  } catch (error) {
    reportError({ operation: EXPORT_FAILED_MSG, where: 'fixHref()', error });
  }
}

function checkPuppeteerBinary(): boolean | undefined {
  try {
    const executablePath = vscode.workspace.getConfiguration('markdown-pdf')['executablePath'] || '';
    if (chromiumResolver.findChromiumFromUserSetting(executablePath)) {
      INSTALL_CHECK = true;
      return true;
    }

    if (chromiumResolver.findChromiumFromSystem()) {
      return true;
    }

    if (extensionContext) {
      const cacheDir = getExtensionCacheDir();
      if (!cacheDir) {
        return false;
      }
      return chromiumResolver.hasAnyCachedChromiumSync(cacheDir);
    }

    return false;
  } catch (error) {
    reportError({ operation: GENERIC_ERROR_MSG, where: 'checkPuppeteerBinary()', error });
  }
}

/*
 * puppeteer install.js
 * https://github.com/GoogleChrome/puppeteer/blob/master/install.js
 */
async function installChromium(): Promise<void> {
  let statusbarmessage: vscode.Disposable | undefined;
  try {
    if (!getAutoDownload()) {
      // autoDownload disabled: defer error to actual export attempt.
      return;
    }

    vscode.window.showInformationMessage('[Markdown PDF] Installing Chromium ...');
    statusbarmessage = vscode.window.setStatusBarMessage('$(markdown) Installing Chromium ...');

    setProxy();

    const StatusbarMessageTimeout = vscode.workspace.getConfiguration('markdown-pdf')['StatusbarMessageTimeout'];
    const cacheDir = getExtensionCacheDir();
    if (!cacheDir) {
      throw new Error('Extension storage path is unavailable.');
    }

    const resolution = await chromiumResolver.resolveChromiumPath('', cacheDir, {
      autoDownload: true,
      onProgress: onProgress
    });

    if (resolution.ok) {
      INSTALL_CHECK = true;
      statusbarmessage.dispose();
      vscode.window.setStatusBarMessage('$(markdown) Chromium installation succeeded!', StatusbarMessageTimeout);
      vscode.window.showInformationMessage('[Markdown PDF] Chromium installation succeeded.');
    } else {
      throw new Error('resolveChromiumPath returned null');
    }
  } catch (error) {
    try {
      if (statusbarmessage) {
        statusbarmessage.dispose();
      }
    } catch (disposeError) {
    }
    const StatusbarMessageTimeout = vscode.workspace.getConfiguration('markdown-pdf')['StatusbarMessageTimeout'];
    vscode.window.setStatusBarMessage('$(markdown) ERROR: Failed to download Chromium!', StatusbarMessageTimeout);
    reportError({
      operation: 'Failed to download Chromium! '
        + 'If you are behind a proxy, set the http.proxy option to settings.json and restart Visual Studio Code. '
        + 'See https://github.com/yzane/vscode-markdown-pdf#chromium',
      where: 'installChromium()',
      error,
    });
  }

  function onProgress(downloadedBytes: number, totalBytes: number): void {
    const StatusbarMessageTimeout = vscode.workspace.getConfiguration('markdown-pdf')['StatusbarMessageTimeout'];
    if (totalBytes > 0) {
      const progress = Math.floor(downloadedBytes / totalBytes * 100);
      vscode.window.setStatusBarMessage('$(markdown) Installing Chromium ' + progress + '%', StatusbarMessageTimeout);
      return;
    }
    vscode.window.setStatusBarMessage('$(markdown) Installing Chromium ...', StatusbarMessageTimeout);
  }
}

// Action label that reveals the diagnostics log; selecting it shows the output channel.
const SHOW_DETAILS_ACTION = 'Show Details';

// Shared toast text for failures that are not individually actionable. Wording is
// split so it fits the situation: export attempts say a file was not produced;
// other internal failures stay generic.
const EXPORT_FAILED_MSG = 'Markdown PDF: export failed. The file was not generated.';
const GENERIC_ERROR_MSG = 'Markdown PDF: an unexpected error occurred.';
const AUTO_DOWNLOAD_DISABLED_MSG =
  'Chromium not found. Automatic download is disabled (markdown-pdf.chromium.autoDownload = false). ' +
  'Install Google Chrome / Chromium / Microsoft Edge, set markdown-pdf.executablePath, ' +
  'or enable markdown-pdf.chromium.autoDownload. See https://github.com/yzane/vscode-markdown-pdf#chromium';

interface ErrorReport {
  operation: string;                    // toast text (human-readable "what failed")
  where?: string;                       // internal function name, log only (e.g. 'exportPdf()')
  error?: unknown;                      // log only: message + stack via formatError
  context?: string;                     // log only: buildContextSummary(ctx, homeDir)
  classify?: boolean;                   // when true, derive a hint + action from error
  action?: diagnostics.ErrorActionSpec; // explicit action (takes precedence over classified)
}

// Perform an error toast's action button. vscode-only; kept out of diagnostics.ts.
function runErrorAction(action: diagnostics.ErrorActionSpec): void {
  if (action.kind === 'settings') {
    vscode.commands.executeCommand('workbench.action.openSettings', action.query);
  } else {
    vscode.env.openExternal(vscode.Uri.parse(action.url));
  }
}

// Present an error: a human-readable toast (operation + optional hint) plus a
// "Show Details" button that reveals the full log (function name, context, hint,
// message, stack) for issue reports. The raw error message is never shown in the
// toast -- only in the log.
function reportError(r: ErrorReport): void {
  const classified = r.classify && r.error !== undefined ? diagnostics.classifyError(r.error) : undefined;
  const hint = classified?.hint;
  const action = r.action ?? classified?.action;

  // Log first so detail is in the channel by the time the user clicks "Show Details".
  // operation is the human-readable summary shown in the toast; log it too so a
  // "Show Details" paste is meaningful even for error-free reports (Tier C / resolver reasons),
  // where there is otherwise only the function name in the channel.
  logger.logError(r.operation);
  if (r.where) {
    logger.logError(r.where);
  }
  if (r.context) {
    logger.logError(r.context);
  }
  if (hint) {
    logger.logError('Hint: ' + hint);
  }
  if (r.error !== undefined) {
    logger.logError(logger.formatError(r.error));
  }

  let toast = 'ERROR: ' + r.operation;
  if (hint) {
    toast += ' — ' + hint;
  }
  const buttons = action ? [action.label, SHOW_DETAILS_ACTION] : [SHOW_DETAILS_ACTION];
  vscode.window.showErrorMessage(toast, ...buttons).then(function (selection) {
    if (action && selection === action.label) {
      runErrorAction(action);
    } else if (selection === SHOW_DETAILS_ACTION) {
      logger.showLog();
    }
  });
}

function notifySanitize(report: utils.SanitizeReport, mode: utils.SanitizeMode, isOnSave: boolean): void {
  if (report.removedElements.length === 0 && report.strippedAttributes.length === 0) {
    return;
  }
  // Always record details to the output channel (manual and on-save).
  logger.logWarn(utils.buildSanitizeLogDetail(report, mode));
  // Toast only on explicit/manual export to avoid spamming on convertOnSave.
  if (!isOnSave) {
    vscode.window.showWarningMessage(utils.buildSanitizeSummary(report), SHOW_DETAILS_ACTION).then(function (selection) {
      if (selection === SHOW_DETAILS_ACTION) {
        logger.showLog();
      }
    });
  }
}

/** Reports local images that stay links in the HTML output, so that the file is not shared without them unnoticed. */
function notifyEmbedWarnings(warnings: readonly string[], isOnSave: boolean): void {
  if (warnings.length === 0) {
    return;
  }
  warnings.forEach(function (warning) { logger.logWarn(warning); });
  // Toast only on explicit/manual export to avoid spamming on convertOnSave.
  if (!isOnSave) {
    const message = 'Some images could not be embedded in the HTML file and stay links (' + warnings.length + ').';
    vscode.window.showWarningMessage(message, SHOW_DETAILS_ACTION).then(function (selection) {
      if (selection === SHOW_DETAILS_ACTION) {
        logger.showLog();
      }
    });
  }
}

/** Reports includes that were not expanded, so that the file is not shared without their content unnoticed. */
function notifyIncludeWarnings(warnings: readonly IncludeWarning[], isOnSave: boolean): void {
  const report = buildIncludeReport(warnings, os.homedir());
  report.warnLines.forEach(function (line) { logger.logWarn(line); });
  report.infoLines.forEach(function (line) { logger.logInfo(line); });
  // Toast only on explicit/manual export to avoid spamming on convertOnSave.
  if (report.toast !== null && !isOnSave) {
    vscode.window.showWarningMessage(report.toast, SHOW_DETAILS_ACTION).then(function (selection) {
      if (selection === SHOW_DETAILS_ACTION) {
        logger.showLog();
      }
    });
  }
}

/** Reports front matter settings that were ignored, so that a spelling mistake does not go unnoticed. */
function notifyFrontMatter(problems: readonly FrontMatterProblem[], isOnSave: boolean): void {
  const report = buildFrontMatterReport(problems);
  report.warnLines.forEach(function (line) { logger.logWarn(line); });
  // Toast only on explicit/manual export to avoid spamming on convertOnSave.
  if (report.toast !== null && !isOnSave) {
    vscode.window.showWarningMessage(report.toast, SHOW_DETAILS_ACTION).then(function (selection) {
      if (selection === SHOW_DETAILS_ACTION) {
        logger.showLog();
      }
    });
  }
}

function setProxy(): void {
  const https_proxy = vscode.workspace.getConfiguration('http')['proxy'] || '';
  if (https_proxy) {
    process.env.HTTPS_PROXY = https_proxy;
    process.env.HTTP_PROXY = https_proxy;
  }
}

async function init(): Promise<void> {
  try {
    if (checkPuppeteerBinary()) {
      INSTALL_CHECK = true;
    } else {
      await installChromium();
    }
  } catch (error) {
    reportError({ operation: GENERIC_ERROR_MSG, where: 'init()', error });
  }
}
