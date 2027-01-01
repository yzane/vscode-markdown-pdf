import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildBrowserEnv } from '../../src/browser-env';

describe('buildBrowserEnv', () => {
  it('removes the compatibility layer on Windows and keeps the other variables', () => {
    const env = { Path: 'C:\\Windows', __COMPAT_LAYER: 'DetectorsAppHealth', HTTP_PROXY: '' };

    assert.deepEqual(buildBrowserEnv(env, 'win32'), { Path: 'C:\\Windows', HTTP_PROXY: '' });
  });

  it('removes layers that a user would select as well, because Edge also exits with them', () => {
    for (const layer of ['RunAsInvoker', 'Installer', 'DetectorsAppHealth RunAsInvoker']) {
      assert.deepEqual(buildBrowserEnv({ __COMPAT_LAYER: layer }, 'win32'), {}, layer);
    }
  });

  it('matches the variable name in any letter case on Windows', () => {
    assert.deepEqual(buildBrowserEnv({ __Compat_Layer: 'DetectorsAppHealth' }, 'win32'), {});
  });

  it('does not change the environment it is given', () => {
    const env = { __COMPAT_LAYER: 'DetectorsAppHealth' };

    buildBrowserEnv(env, 'win32');

    assert.deepEqual(env, { __COMPAT_LAYER: 'DetectorsAppHealth' });
  });

  it('keeps every variable on other platforms', () => {
    const env = { PATH: '/usr/bin', __COMPAT_LAYER: 'DetectorsAppHealth' };

    for (const platform of ['linux', 'darwin'] as const) {
      assert.deepEqual(buildBrowserEnv(env, platform), env, platform);
    }
  });
});
