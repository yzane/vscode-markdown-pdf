// Finds images that start with "/" in the workspace folder, like the VS Code
// preview does. Kept free of any 'vscode' import so it stays unit-testable.
import fs from 'fs';
import path from 'path';

/** Returns a path relative to the document, or null when the src has to stay as written. */
export type ImageSrcResolver = (src: string) => string | null;

/** Returns the decoded path of a src that may point into the folder, or null. */
function parseRootPath(src: string): string | null {
  // Checked before decoding, so that "%2F..." stays as written.
  if (!src.startsWith('/')) {
    return null;
  }
  let decoded: string;
  try {
    decoded = decodeURIComponent(src.split(/[?#]/)[0]);
  } catch {
    return null;
  }
  // PDF output accepts backslashes on every platform (see convertImgPath in utils.ts).
  const normalized = decoded.replace(/\\/g, '/');
  // "//host" is a web URL. A path that ends with "/", "/." or "/.." names a folder,
  // but join() and Windows would still find a file.
  if (normalized[1] === '/' || /\/\.{0,2}$/.test(normalized)) {
    return null;
  }
  // A colon names a drive or an alternate data stream on Windows.
  if (process.platform === 'win32' && normalized.includes(':')) {
    return null;
  }
  return normalized;
}

function isInside(folder: string, filePath: string): boolean {
  const relative = path.relative(folder, filePath);
  return relative !== '' && relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative);
}

function isFile(filePath: string): boolean {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    // A path that cannot be examined counts as missing, so the src stays as written.
    return false;
  }
}

export function createWorkspaceImageResolver(documentPath: string, workspaceFolder: string): ImageSrcResolver {
  const segments = (path.relative(path.dirname(documentPath), workspaceFolder) || '.').split(path.sep);
  // Anything but ".." means the document is not known to be inside the folder.
  if (segments.join('/') !== '.' && !segments.every((segment) => segment === '..')) {
    return () => null;
  }
  // Only dots are added, so no folder name shows up in the output.
  const prefix = segments.join('/');

  return (src) => {
    const rootPath = parseRootPath(src);
    if (rootPath === null) {
      return null;
    }
    // join(), not resolve(): the path must never be read as an absolute one.
    const filePath = path.join(workspaceFolder, rootPath);
    // The file system is touched only for a path that passed every other check.
    return isInside(workspaceFolder, filePath) && isFile(filePath) ? prefix + src : null;
  };
}
