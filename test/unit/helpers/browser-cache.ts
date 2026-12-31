// Builds a real browser cache on disk for the tests of chromium-download and chromium-resolver.
import fs from 'fs';
import path from 'path';
// Use require() to get a mutable CJS object for monkey-patching in tests
// eslint-disable-next-line @typescript-eslint/no-require-imports
export const PB: typeof import('@puppeteer/browsers') = require('@puppeteer/browsers');

export type InstallOptions = Parameters<typeof PB.install>[0];

/** Path of the executable of a build stored under root. */
export function executableIn(root: string, buildId: string, platform = PB.BrowserPlatform.LINUX): string {
  return PB.computeExecutablePath({ browser: PB.Browser.CHROME, buildId, cacheDir: root, platform });
}

/** Writes a file with its parent folders and returns its path. */
export function writeFile(file: string, content: string): string {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  return file;
}

/** Replaces a function of PB and returns a function that restores it. */
export function replaceInPB(name: keyof typeof PB, value: unknown): () => void {
  const original = Object.getOwnPropertyDescriptor(PB, name)!;
  Object.defineProperty(PB, name, { configurable: true, enumerable: true, writable: true, value: value });
  return function () { Object.defineProperty(PB, name, original); };
}
