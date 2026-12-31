import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readImageConfig, readPdfConfig, type SettingReader } from '../../src/output-config';
import { buildImageOptions, buildPdfOptions } from '../../src/utils';

const PROPERTIES: Record<string, { default?: unknown }> =
  require('../../package.json').contributes.configuration.properties;

/** The values of package.json, with some of them replaced. */
function createReader(values: Record<string, unknown> = {}): SettingReader {
  return <T>(key: string) => (key in values ? values[key] : PROPERTIES['markdown-pdf.' + key]?.default) as T | undefined;
}

describe('readPdfConfig', function () {
  it('should give the usual options for the default settings', function () {
    const { headerTemplate, footerTemplate, ...options } = buildPdfOptions(readPdfConfig(createReader(), '/out/a.pdf'));
    assert.deepStrictEqual(options, {
      path: '/out/a.pdf',
      scale: 1,
      displayHeaderFooter: true,
      printBackground: true,
      landscape: false,
      pageRanges: '',
      format: 'A4',
      width: '',
      height: '',
      margin: { top: '1.5cm', right: '1cm', bottom: '1cm', left: '1cm' },
      timeout: 0,
    });
    assert.match(headerTemplate as string, /<span class='title'><\/span>.*>\d{4}-\d{2}-\d{2}<\/div>$/);
    assert.strictEqual(footerTemplate, PROPERTIES['markdown-pdf.footerTemplate'].default);
  });

  it('should read every setting', function () {
    const values = {
      width: '10cm',
      height: '20cm',
      format: 'A5',
      orientation: 'landscape',
      scale: 0.5,
      displayHeaderFooter: false,
      headerTemplate: '<p>h</p>',
      footerTemplate: '<p>f</p>',
      printBackground: false,
      pageRanges: '2-3',
    };
    const margin = { top: '1mm', right: '2mm', bottom: '3mm', left: '4mm' };
    const margins = Object.fromEntries(Object.entries(margin).map(([side, value]) => ['margin.' + side, value]));
    assert.deepStrictEqual(
      readPdfConfig(createReader({ ...values, ...margins }), '/out/a.pdf'),
      { path: '/out/a.pdf', ...values, margin },
    );
  });

  it('should hide a header whose template is empty', function () {
    const options = buildPdfOptions(readPdfConfig(createReader({ headerTemplate: '' }), '/out/a.pdf'));
    assert.strictEqual(options.headerTemplate, '<div></div>');
  });
});

describe('readImageConfig', function () {
  it('should take the whole page for the default settings', function () {
    assert.deepStrictEqual(
      buildImageOptions(readImageConfig(createReader(), '/out/a.jpeg', 'jpeg')),
      { path: '/out/a.jpeg', quality: 100, fullPage: true, omitBackground: false },
    );
    assert.deepStrictEqual(
      buildImageOptions(readImageConfig(createReader(), '/out/a.png', 'png')),
      { path: '/out/a.png', quality: undefined, fullPage: true, omitBackground: false },
    );
  });

  it('should read every setting', function () {
    const values = { quality: 80, 'clip.x': 1, 'clip.y': 2, 'clip.width': 100, 'clip.height': 50, omitBackground: true };
    assert.deepStrictEqual(
      buildImageOptions(readImageConfig(createReader(values), '/out/a.jpeg', 'jpeg')),
      { path: '/out/a.jpeg', quality: 80, fullPage: false, clip: { x: 1, y: 2, width: 100, height: 50 }, omitBackground: true },
    );
  });
});
