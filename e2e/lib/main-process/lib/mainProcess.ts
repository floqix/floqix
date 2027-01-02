import { createRequire } from 'node:module';
import type { Electron } from './interfaces/Electron.ts';

// The app's main process, for what the tests load into it ahead of main.ts: mocks.ts, and
// pageCoverage.ts when they collect coverage.
export class MainProcess {
  // Whether it's the process that this runs in. NODE_OPTIONS, which loads them, reaches every Node
  // that the app starts, too.
  static isThisProcess() {
    return 'type' in process && process.type === 'browser';
  }

  // Calls use with Electron once its electron module is there. They're loaded before Electron has set
  // it up, which it does before the next tick, and so before the app's window opens.
  static withElectron(use: (electron: Electron) => void) {
    process.nextTick(() => {
      // As the electron module is, for the parts that they use (see Electron).
      use(createRequire(import.meta.url)('electron') as Electron);
    });
  }
}
