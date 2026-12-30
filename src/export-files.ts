// File name and file identity rules for exports. Free of vscode so it can be unit tested.
import fs from 'fs';
import path from 'path';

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
