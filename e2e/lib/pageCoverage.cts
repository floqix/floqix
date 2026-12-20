// Loaded into the app's main process, ahead of main.ts, when the tests collect coverage
// (see "Coverage" in e2e/CLAUDE.md): App.environment() gives it to the app with --require
// in NODE_OPTIONS. V8 writes the main process's coverage on its own, into the folder
// that NODE_V8_COVERAGE names, as the app quits, but not the page's, which runs in a
// process of its own, without Node. So this starts V8's coverage in the window's page
// before the page runs a line, through Electron's own connection to the page's DevTools,
// and saves it when the test calls savePageCoverage(file) in the page, which App.close()
// does just before it closes the window.
//
// It's CommonJS, as --require loads it. Node runs it before Electron has set up its
// electron module, which Electron does before the next tick, and so before the app's
// window opens.

// The parts of Electron's API used here, as the tests don't install Electron's types.
type Debugger = {
  attach(): void;
  isAttached(): boolean;
  sendCommand(method: string, params?: object): Promise<unknown>;
  on(event: 'message', listener: (event: unknown, method: string, params: { name?: string; payload?: string }) => void): void;
};
type WebContents = { getType(): string; debugger: Debugger };
type Electron = { app: { on(event: 'web-contents-created', listener: (event: unknown, contents: WebContents) => void): void } };

const fs: typeof import('node:fs') = require('node:fs');
const path: typeof import('node:path') = require('node:path');
const url: typeof import('node:url') = require('node:url');

// Only in the app's main process: NODE_OPTIONS reaches every Node the app starts, too.
if ('type' in process && process.type === 'browser') {
  process.nextTick(() => {
    // As the electron module is, for the parts used here (see above).
    const { app } = require('electron') as Electron;
    app.on('web-contents-created', (_event, contents) => {
      // The window's page, which is offscreen in an app run hidden, as the tests run it.
      if (!['window', 'offscreen'].includes(contents.getType())) return;
      const page = contents.debugger;
      // standIns.cts, loaded first, has attached it already (see App.environment).
      if (!page.isAttached()) page.attach();
      // Sent before main.ts loads the page into the window, so that V8 counts each block
      // of code the page runs from its first line, as it does for the main process.
      Promise.all([
        page.sendCommand('Profiler.enable'),
        page.sendCommand('Profiler.startPreciseCoverage', { callCount: true, detailed: true }),
        page.sendCommand('Runtime.addBinding', { name: 'savePageCoverage' }),
      ]).catch((error) => console.error(`Couldn't start the page's coverage: ${error}`));
      page.on('message', (_event, method, params) => {
        if (method !== 'Runtime.bindingCalled' || params.name !== 'savePageCoverage' || !params.payload) return;
        save(page, params.payload).catch((error) => console.error(`Couldn't save the page's coverage: ${error}`));
      });
    });
  });
}

// Writes the page's coverage to file, as V8 writes a process's to NODE_V8_COVERAGE, with
// each script's url a file: URL, as coverage.ts takes only those: the preload's comes as
// its path.
async function save(page: Debugger, file: string) {
  // As the protocol says Profiler.takePreciseCoverage answers.
  const { result } = (await page.sendCommand('Profiler.takePreciseCoverage')) as { result: { url: string }[] };
  for (const script of result) if (path.isAbsolute(script.url)) script.url = url.pathToFileURL(script.url).href;
  // Written whole, then renamed, so the test never finds half of it.
  fs.writeFileSync(`${file}.part`, JSON.stringify({ result }));
  fs.renameSync(`${file}.part`, file);
}
