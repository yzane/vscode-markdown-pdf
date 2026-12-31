// Reads the settings for PDF and image exports. Kept free of any 'vscode'
// import, so it stays unit-testable.
import type { ImageConfig, PdfConfig } from './utils';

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

export function readImageConfig(read: SettingReader, outputPath: string, type: 'png' | 'jpeg'): ImageConfig {
  return {
    path: outputPath,
    type,
    quality: read<number>('quality') || 100,
    clip: {
      x: read<number>('clip.x') || null,
      y: read<number>('clip.y') || null,
      width: read<number>('clip.width') || null,
      height: read<number>('clip.height') || null,
    },
    omitBackground: read<boolean>('omitBackground'),
  };
}
