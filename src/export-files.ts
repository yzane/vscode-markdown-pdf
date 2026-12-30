// File name, file identity and temporary file rules for exports. Free of vscode so it can be unit tested.
import fs from 'fs';
import path from 'path';
import { generateTmpHtmlFilename } from './utils';
import { logWarn, formatError } from './logger';

const TMP_HTML_ATTEMPTS = 1000;

/** Replaces the last extension of the source path, or appends one if there is none. */
export function buildExportFilename(sourcePath: string, type: string): string {
  const stem = sourcePath.slice(0, sourcePath.length - path.extname(sourcePath).length);
  return stem + '.' + type;
}

function statIfExists(filePath: string): fs.BigIntStats | undefined {
  try {
    return fs.statSync(filePath, { bigint: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return undefined;
    }
    throw error;
  }
}

/** True if both paths lead to one existing file, through letter case or links included. */
export function isSameFile(a: string, b: string): boolean {
  const statA = statIfExists(a);
  const statB = statIfExists(b);
  if (!statA || !statB) {
    return false;
  }
  // Some file systems report no file number.
  if (statA.ino === BigInt(0) || statB.ino === BigInt(0)) {
    return fs.realpathSync.native(a) === fs.realpathSync.native(b);
  }
  return statA.dev === statB.dev && statA.ino === statB.ino;
}

// Resolves to undefined if something already has the name.
async function openNewFile(filePath: string): Promise<fs.promises.FileHandle | undefined> {
  try {
    return await fs.promises.open(filePath, 'wx');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
      return undefined;
    }
    throw error;
  }
}

/** Removes a file made by createTmpHtml(). A file that is already gone is not an error. */
export async function removeTmpHtml(tmpPath: string): Promise<void> {
  try {
    await fs.promises.unlink(tmpPath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw error;
    }
  }
}

async function writeNewFile(handle: fs.promises.FileHandle, filePath: string, content: string): Promise<void> {
  let closing = false;
  try {
    await handle.writeFile(content, 'utf-8');
    closing = true;
    await handle.close();
  } catch (error) {
    // Not needed if close() itself failed. The first error is the one to throw.
    if (!closing) {
      await handle.close().catch((closeError) => {
        logWarn('Failed to close temporary HTML after a write error: ' + formatError(closeError));
      });
    }
    try {
      await removeTmpHtml(filePath);
    } catch (removeError) {
      logWarn('Failed to delete temporary HTML after a write error: ' + formatError(removeError));
    }
    throw error;
  }
}

/**
 * Writes the HTML to a new file next to the source and returns its path.
 * Never touches anything that already exists.
 */
export async function createTmpHtml(sourcePath: string, html: string): Promise<string> {
  for (let attempt = 1; attempt <= TMP_HTML_ATTEMPTS; attempt++) {
    const candidate = generateTmpHtmlFilename(sourcePath, attempt);
    // Exclusive creation checks and creates in one step, so parallel exports cannot collide.
    const handle = await openNewFile(candidate);
    if (handle) {
      await writeNewFile(handle, candidate, html);
      return candidate;
    }
  }
  throw new Error('No free name for the temporary HTML file: ' + generateTmpHtmlFilename(sourcePath));
}
