// Decides which files a :[label](path) include may read, and reads them. Kept
// free of any 'vscode' import and of logging, so it stays unit-testable:
// callers read the failures and decide how to report them.
import fs from 'fs';
import path from 'path';
import { removeFrontMatter } from './front-matter';

export interface IncludeLimits {
  readonly maxCount: number;
  readonly maxTotalBytes: number;
  readonly maxDepth: number;
}

export const INCLUDE_LIMITS: IncludeLimits = {
  maxCount: 1000,
  maxTotalBytes: 10 * 1024 * 1024,
  maxDepth: 20,
};

/** The file an include is written in. chain holds real paths, the exported document first. */
export interface IncludeContext {
  readonly dir: string;
  readonly chain: readonly string[];
}

export type IncludeResult =
  | { readonly ok: true; readonly text: string; readonly context: IncludeContext; readonly frontMatterRemoved?: true }
  | { readonly ok: false; readonly message: string; readonly resolvedPath: string; readonly hint?: string };

export interface IncludeReader {
  readonly rootContext: IncludeContext;
  read(target: string, context: IncludeContext): IncludeResult;
}

// Only these can have front matter, which is left out of the included text.
const MARKDOWN_EXTENSIONS: ReadonlySet<string> = new Set([
  '.md', '.mkd', '.mdwn', '.mdown', '.markdown', '.markdn', '.mdtxt', '.mdtext', '.workbook',
]);

const INCLUDABLE_EXTENSIONS: ReadonlySet<string> = new Set([
  ...MARKDOWN_EXTENSIONS,
  '.txt', '.html', '.htm', '.svg', '.puml', '.plantuml',
]);

// Longer than any extension above. path.extname() reads the whole text, and an
// unfinished include can make the target as long as the document.
const EXTENSION_SEARCH_LENGTH = 32;

const OUTSIDE_HINT =
  'To allow another folder, add it to markdown-pdf.markdown-it-include.additionalFolders in your user or remote settings.';

// The messages quote the target as written, never a resolved path, because they
// appear in the exported file.
const MESSAGES = {
  notFound: (target: string) => `File '${target}' not found.`,
  unreadable: (target: string) => `File '${target}' could not be read.`,
  outside: (target: string) => `'${target}' is outside the folders that files can be included from.`,
  type: (target: string) => `'${target}' is not a type of file that can be included.`,
  circular: (target: string) => `Circular reference to '${target}'.`,
  limit: (target: string) => `'${target}' was not included because the document includes too much content.`,
};

type Failure = keyof typeof MESSAGES;

interface LoadedFile {
  readonly text: string;
  readonly bytes: number;
  readonly frontMatterRemoved?: true;
}

export function hasIncludableExtension(target: string): boolean {
  return INCLUDABLE_EXTENSIONS.has(path.extname(target.slice(-EXTENSION_SEARCH_LENGTH)).toLowerCase());
}

function fail(failure: Failure, target: string, resolvedPath: string): IncludeResult {
  const result = { ok: false, message: MESSAGES[failure](target), resolvedPath } as const;
  return failure === 'outside' ? { ...result, hint: OUTSIDE_HINT } : result;
}

/** Compares the path texts only. path.relative() ignores case on Windows. */
function isInside(folders: readonly string[], filePath: string): boolean {
  return folders.some((folder) => {
    const relative = path.relative(folder, filePath);
    // An absolute result means another drive or another share.
    return relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative);
  });
}

interface PathParts {
  readonly root: string;
  readonly names: readonly string[];
}

/** Lowercases only A-Z in the root: a drive or a share has no fixed spelling on disk. */
function splitPath(filePath: string): PathParts {
  const { root } = path.parse(filePath);
  return {
    root: root.replace(/[\\/]+$/, '').replace(/[A-Z]/g, (letter) => letter.toLowerCase()),
    names: filePath.slice(root.length).split(path.sep).filter(Boolean),
  };
}

/**
 * Compares real paths exactly, because names that differ only in case can be two
 * folders, also on Windows. Real paths have the spelling on disk. A folder whose
 * real path cannot be read stays as written, so another spelling is refused.
 */
function isInsideRealFolder(folders: readonly PathParts[], realPath: string): boolean {
  const file = splitPath(realPath);
  return folders.some(({ root, names }) =>
    root === file.root && names.length < file.names.length && names.every((name, index) => name === file.names[index]));
}

/**
 * On Windows, a colon after the drive letter names an alternate data stream. It
 * also appears in a share path such as \\C:\dir, which isInside() accepts
 * because path.win32.relative() takes it for the local C:\dir.
 */
function hasStrayColon(filePath: string): boolean {
  return process.platform === 'win32' && filePath.replace(/^[a-z]:/i, '').includes(':');
}

function getRealPathOrSelf(filePath: string): string {
  try {
    return fs.realpathSync.native(filePath);
  } catch {
    return filePath;
  }
}

/** Applies the same normalization as markdown-it, and drops the byte order mark. */
function normalizeText(text: string): string {
  return text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\0/g, '\uFFFD');
}

/** bytes is the size on disk, so the limits also count the front matter that is left out. */
function toLoadedFile(realPath: string, content: Buffer): LoadedFile {
  const text = normalizeText(content.toString('utf8'));
  const body = MARKDOWN_EXTENSIONS.has(path.extname(realPath).toLowerCase()) ? removeFrontMatter(text) : null;
  return body === null
    ? { text, bytes: content.length }
    : { text: body, bytes: content.length, frontMatterRemoved: true };
}

/** Creates a reader for one export. It keeps the limits and the file cache of that export. */
export function createIncludeReader(options: {
  documentPath: string;
  roots: readonly string[];
  limits?: IncludeLimits;
}): IncludeReader {
  const limits = options.limits ?? INCLUDE_LIMITS;
  const writtenRoots = options.roots.map((root) => path.resolve(root));
  const realRoots = writtenRoots.map(getRealPathOrSelf);
  // A path may be written either through a linked root or through its real location.
  const textRoots = [...writtenRoots, ...realRoots];
  const realRootParts = realRoots.map(splitPath);
  const cache = new Map<string, LoadedFile>();
  let count = 0;
  let totalBytes = 0;

  /** The size is checked before reading, so that an oversized file is never loaded. */
  function load(realPath: string): LoadedFile | 'unreadable' | 'limit' {
    const remaining = limits.maxTotalBytes - totalBytes;
    const cached = cache.get(realPath);
    if (cached) {
      return cached.bytes > remaining ? 'limit' : cached;
    }
    try {
      const stats = fs.statSync(realPath);
      if (!stats.isFile()) {
        return 'unreadable';
      }
      if (stats.size > remaining) {
        return 'limit';
      }
      const file = toLoadedFile(realPath, fs.readFileSync(realPath));
      cache.set(realPath, file);
      return file;
    } catch {
      return 'unreadable';
    }
  }

  function read(target: string, context: IncludeContext): IncludeResult {
    count += 1;
    const filePath = path.resolve(context.dir, target);
    if (count > limits.maxCount || context.chain.length > limits.maxDepth) {
      return fail('limit', target, filePath);
    }
    // Has to stay before the first file system call: on Windows, merely touching
    // a path on a network share connects to the server it names.
    if (!isInside(textRoots, filePath)) {
      return fail('outside', target, filePath);
    }
    // No file can have such a name, so allowing another folder would not help.
    if (hasStrayColon(filePath)) {
      return fail('notFound', target, filePath);
    }
    let realPath: string;
    try {
      realPath = fs.realpathSync.native(filePath);
    } catch (error: unknown) {
      const code = (error as NodeJS.ErrnoException).code;
      return fail(code === 'ENOENT' || code === 'ENOTDIR' ? 'notFound' : 'unreadable', target, filePath);
    }
    // A link inside the roots can lead anywhere, so check what it points at.
    if (!isInsideRealFolder(realRootParts, realPath)) {
      return fail('outside', target, realPath);
    }
    if (!hasIncludableExtension(realPath)) {
      return fail('type', target, realPath);
    }
    if (context.chain.includes(realPath)) {
      return fail('circular', target, realPath);
    }
    const file = load(realPath);
    if (typeof file === 'string') {
      return fail(file, target, realPath);
    }
    totalBytes += file.bytes;
    // Relative paths stay based on the path as written, not on the link target.
    const next: IncludeContext = { dir: path.dirname(filePath), chain: [...context.chain, realPath] };
    const { text, frontMatterRemoved } = file;
    return { ok: true, text, context: next, ...(frontMatterRemoved ? { frontMatterRemoved } : {}) };
  }

  return {
    rootContext: {
      dir: path.dirname(options.documentPath),
      chain: [getRealPathOrSelf(options.documentPath)],
    },
    read,
  };
}

function isFolder(folderPath: string): boolean {
  try {
    return fs.statSync(folderPath).isDirectory();
  } catch {
    return false;
  }
}

/** On Windows, \dir is absolute but takes its drive from the process's current directory. */
function isFullPath(folderPath: string): boolean {
  if (!path.isAbsolute(folderPath)) {
    return false;
  }
  // A drive or share root is longer than the lone separator.
  return process.platform !== 'win32' || path.parse(folderPath).root.length > 1;
}

/** Accepts only full paths and ~/ paths, so the meaning never depends on the document or the process. */
function resolveAdditionalFolder(entry: unknown, homeDir: string): string | undefined {
  if (typeof entry !== 'string') {
    return undefined;
  }
  const expanded = entry.startsWith('~/') ? path.join(homeDir, entry.slice(2)) : entry;
  if (!isFullPath(expanded)) {
    return undefined;
  }
  const folder = path.resolve(expanded);
  return isFolder(folder) ? folder : undefined;
}

/** String() throws for some objects a settings file can hold, so objects are written as JSON. */
function describeEntry(entry: unknown): string {
  return typeof entry === 'string' ? entry : JSON.stringify(entry) ?? 'undefined';
}

/** Returns the folders files can be included from, and the setting entries that were ignored. */
export function resolveIncludeRoots(options: {
  documentPath: string;
  workspaceFolder: string | undefined;
  additionalFolders: unknown;
  homeDir: string;
}): { readonly roots: readonly string[]; readonly ignored: readonly string[] } {
  const entries: readonly unknown[] = Array.isArray(options.additionalFolders) ? options.additionalFolders : [];
  const resolved = entries.map((entry) => ({ entry, folder: resolveAdditionalFolder(entry, options.homeDir) }));
  return {
    roots: [
      options.workspaceFolder ?? path.dirname(options.documentPath),
      ...resolved.flatMap(({ folder }) => (folder === undefined ? [] : [folder])),
    ],
    ignored: resolved.filter(({ folder }) => folder === undefined).map(({ entry }) => describeEntry(entry)),
  };
}
