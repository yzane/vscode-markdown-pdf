// Environment for the launched browser. Like diagnostics.ts, this module does not
// import vscode, so it stays unit-testable under tsx without an editor runtime.

const COMPAT_LAYER_KEY = '__COMPAT_LAYER';

// Returns the environment to launch the browser with. Windows can start VS Code with
// a compatibility layer such as DetectorsAppHealth, and child processes inherit it in
// __COMPAT_LAYER. Edge then relaunches itself and the first process exits with code 0,
// so Puppeteer loses the browser it started. Edge 159 did this with every layer
// tried, including ones a user would select (RunAsInvoker), so the whole variable is removed.
export function buildBrowserEnv(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): NodeJS.ProcessEnv {
  if (platform !== 'win32') {
    return env;
  }
  // Windows variable names are case-insensitive, but the keys of a copied object are not.
  return Object.fromEntries(
    Object.entries(env).filter(([key]) => key.toUpperCase() !== COMPAT_LAYER_KEY)
  );
}
