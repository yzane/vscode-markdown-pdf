import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { SanitizeMode } from '../../src/html-sanitizer';
import { createTemplateSanitizer, readImageConfig, readPdfConfig, type SettingReader } from '../../src/output-config';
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

  const FULL_CLIP = { 'clip.x': 0, 'clip.y': 0, 'clip.width': 100, 'clip.height': 50 };
  const readClip = (values: Record<string, unknown>) => {
    const { fullPage, clip } = buildImageOptions(readImageConfig(createReader({ ...FULL_CLIP, ...values }), '/out/a.png', 'png'));
    return { fullPage, clip };
  };

  it('should accept 0 for the position of the clip area', function () {
    assert.deepStrictEqual(readClip({}), { fullPage: false, clip: { x: 0, y: 0, width: 100, height: 50 } });
  });

  for (const key of Object.keys(FULL_CLIP)) {
    it(`should take the whole page when ${key} is not set`, function () {
      for (const value of ['', null, undefined]) {
        assert.deepStrictEqual(readClip({ [key]: value }), { fullPage: true, clip: undefined }, String(value));
      }
    });
  }

  it('should take the whole page when the clip area has no width or height', function () {
    assert.deepStrictEqual(readClip({ 'clip.width': 0 }), { fullPage: true, clip: undefined });
    assert.deepStrictEqual(readClip({ 'clip.height': 0 }), { fullPage: true, clip: undefined });
  });

  it('should accept 0 for the quality and use 100 when it is not set', function () {
    const readQuality = (quality: unknown) => readImageConfig(createReader({ quality }), '/out/a.jpeg', 'jpeg').quality;
    assert.deepStrictEqual([0, '', null, undefined].map(readQuality), [0, 100, 100, 100]);
  });
});

describe('createTemplateSanitizer', function () {
  const NOTHING = { removedElements: [], strippedAttributes: [] };

  interface Templates {
    readonly headerTemplate?: string;
    readonly footerTemplate?: string;
  }

  /** The templates that reach Chromium when the front matter and the settings hold the given ones. */
  function build(frontMatter: Templates, mode: SanitizeMode = 'gfm', settings: Templates = {}) {
    const sanitizer = createTemplateSanitizer({ values: new Map(Object.entries(frontMatter)), problems: [] }, mode);
    const config = readPdfConfig(createReader({ ...settings, ...frontMatter }), '/out/a.pdf');
    const { headerTemplate, footerTemplate } = buildPdfOptions(config, sanitizer.sanitize);
    return { headerTemplate, footerTemplate, report: sanitizer.getReport() };
  }

  it('should hide a header or footer that is empty after sanitizing', function () {
    assert.deepStrictEqual(build({ headerTemplate: '<script>1</script>', footerTemplate: '<script>2</script>' }), {
      headerTemplate: '<div></div>',
      footerTemplate: '<div></div>',
      report: { removedElements: ['script', 'script'], strippedAttributes: [] },
    });
  });

  for (const mode of ['gfm', 'gfm-allow-style'] as const) {
    it(`should keep <style> and remove a javascript: link in the ${mode} mode`, function () {
      const { headerTemplate, report } = build({ headerTemplate: '<style>.a{}</style><a href="javascript:1">x</a>' }, mode);
      assert.strictEqual(headerTemplate, '<style>.a{}</style><a>x</a>');
      assert.deepStrictEqual(report, { removedElements: [], strippedAttributes: ['href(javascript:)'] });
    });
  }

  it('should remove a javascript: link that a date placeholder builds', function () {
    const { footerTemplate, report } = build({ footerTemplate: '<a href="%%LOCAL-DATE:javascript%%:1">x</a>' });
    assert.strictEqual(footerTemplate, '<a>x</a>');
    assert.deepStrictEqual(report.strippedAttributes, ['href(javascript:)']);
  });

  it('should change nothing when sanitize is none', function () {
    const headerTemplate = '<a href="javascript:1" onclick="1">x</a><script>1</script>';
    const result = build({ headerTemplate }, 'none');
    assert.strictEqual(result.headerTemplate, headerTemplate);
    assert.deepStrictEqual(result.report, NOTHING);
  });

  it('should not change a template from the settings', function () {
    const headerTemplate = '<a href="javascript:1">x</a><script>1</script>';
    const result = build({ footerTemplate: '<b onclick="1">f</b>' }, 'gfm', { headerTemplate });
    assert.strictEqual(result.headerTemplate, headerTemplate);
    assert.strictEqual(result.footerTemplate, '<b>f</b>');
    assert.deepStrictEqual(result.report, { removedElements: [], strippedAttributes: ['onclick'] });
  });

  it('should not change the default templates', function () {
    const headerTemplate = PROPERTIES['markdown-pdf.headerTemplate'].default as string;
    const footerTemplate = PROPERTIES['markdown-pdf.footerTemplate'].default as string;
    const result = build({ headerTemplate, footerTemplate });
    const withoutDate = (html: unknown) => String(html).replace(/\d{4}-\d{2}-\d{2}/, '%%ISO-DATE%%');
    assert.strictEqual(withoutDate(result.headerTemplate), headerTemplate);
    assert.strictEqual(result.footerTemplate, footerTemplate);
    assert.deepStrictEqual(result.report, NOTHING);
  });
});
