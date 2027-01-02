import fs from 'node:fs';
import path from 'node:path';
import type { ElectronApp } from './interfaces/ElectronApp.ts';
import type { WebContents } from './interfaces/WebContents.ts';

// The page in the app's window, as the app's main process has it, for the tests to change what it
// runs in and to use its DevTools, from before the page runs a line.
export class WindowPage {
  // What Electron calls a page that's in a window, and one that's offscreen, as the window's is in an
  // app run hidden, which is how the tests run it.
  private static readonly TYPES = ['window', 'offscreen'];

  private readonly app: ElectronApp;
  private readonly contents: WebContents;

  constructor(app: ElectronApp, contents: WebContents) {
    this.app = app;
    this.contents = contents;
  }

  // Calls onMade with the window's page as the app makes it. That's before main.ts loads the page into
  // the window, so the page's first line already finds what's done to it then.
  static onMade(app: ElectronApp, onMade: (page: WindowPage) => void) {
    app.on('web-contents-created', (_event, contents) => {
      if (WindowPage.TYPES.includes(contents.getType())) onMade(new WindowPage(app, contents));
    });
  }

  // Sends the page a command of Chromium's DevTools protocol, and resolves with its answer. The page
  // has one connection for them, which mocks.ts and pageCoverage.ts share when both are loaded.
  send(command: string, params?: object) {
    const devTools = this.contents.debugger;
    if (!devTools.isAttached()) devTools.attach();
    return devTools.sendCommand(command, params);
  }

  // Gives the page a function called name, which calls onCall with the text that it's called with.
  expose(name: string, onCall: (text: string) => void) {
    this.contents.debugger.on('message', (_event, method, params) => {
      if (method === 'Runtime.bindingCalled' && params.name === name && params.payload) onCall(params.payload);
    });
    return this.send('Runtime.addBinding', { name });
  }

  // Has every page that the window's session loads from now on run the script source before anything of
  // its own. The script is in a file called name, in the app's data folder, which the test deletes
  // after.
  preload(name: string, source: string) {
    const file = path.join(this.app.getPath('userData'), name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, source);
    this.contents.session.registerPreloadScript({ type: 'frame', filePath: file });
  }

  // Has it draw at most framesPerSecond frames a second. Electron takes that only of a page that's
  // offscreen.
  drawAtMost(framesPerSecond: number) {
    if (this.contents.getType() === 'offscreen') this.contents.setFrameRate(framesPerSecond);
  }
}
