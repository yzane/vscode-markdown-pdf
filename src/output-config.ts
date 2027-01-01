// Reads the settings for PDF and image exports, and sanitizes header and footer
// templates that come from a document. Kept free of any 'vscode' import, so it
// stays unit-testable.
import type { FrontMatterSettings } from './front-matter-settings';
import { mergeReports, sanitizeRawHtml } from './html-sanitizer';
import type { SanitizeMode, SanitizeReport } from './html-sanitizer';
import type { ImageConfig, PdfConfig, TemplateKey } from './utils';

/** Reads a setting: the value from the front matter if there is one, otherwise the VS Code setting. */
export type SettingReader = <T>(key: string) => T | undefined;

export function readPdfConfig(read: SettingReader, outputPath: string): PdfConfig {
  return {
    path: outputPath,
    width: read<string>('width') || '',
    height: read<string>('height') || '',
    format: read<string>('format') || 'A4',
    orientation: read<string>('orientation') || '',
    scale: read<number>('scale'),
    displayHeaderFooter: read<boolean>('displayHeaderFooter'),
    headerTemplate: read<string>('headerTemplate') || '',
    footerTemplate: read<string>('footerTemplate') || '',
    printBackground: read<boolean>('printBackground'),
    pageRanges: read<string>('pageRanges') || '',
    margin: {
      top: read<string>('margin.top') || '',
      right: read<string>('margin.right') || '',
      bottom: read<string>('margin.bottom') || '',
      left: read<string>('margin.left') || '',
    },
  };
}

/** Reads a number that can be 0. The settings write "not set" as "" or null. */
function readNumber(read: SettingReader, key: string): number | null {
  const value = read<number>(key);
  return value === 0 ? 0 : value || null;
}

export function readImageConfig(read: SettingReader, outputPath: string, type: 'png' | 'jpeg'): ImageConfig {
  return {
    path: outputPath,
    type,
    quality: readNumber(read, 'quality') ?? 100,
    clip: {
      x: readNumber(read, 'clip.x'),
      y: readNumber(read, 'clip.y'),
      // An area without width or height counts as not set.
      width: read<number>('clip.width') || null,
      height: read<number>('clip.height') || null,
    },
    omitBackground: read<boolean>('omitBackground'),
  };
}

/**
 * Sanitizes the header and footer templates that come from the front matter. Those from
 * the settings are the user's own and stay as they are. Pass sanitize to buildPdfOptions().
 */
export function createTemplateSanitizer(frontMatter: FrontMatterSettings, mode: SanitizeMode): {
  readonly sanitize: (key: TemplateKey, html: string) => string;
  readonly getReport: () => SanitizeReport;
} {
  let reports: readonly SanitizeReport[] = [];
  return {
    sanitize: (key, html) => {
      if (mode === 'none' || !frontMatter.values.has(key)) {
        return html;
      }
      // Also in the "gfm" mode: <style> in a template does not reach the document.
      const result = sanitizeRawHtml(html, 'gfm-allow-style', { removeWithContent: true });
      reports = [...reports, result.report];
      return result.html;
    },
    getReport: () => mergeReports(reports),
  };
}
