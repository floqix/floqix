import type { ElectronApp } from './ElectronApp.ts';
import type { ElectronClipboard } from './ElectronClipboard.ts';
import type { ElectronProtocol } from './ElectronProtocol.ts';

// Electron's electron module, with the parts that the tests use in the app's main process, as they don't
// install Electron's types. Each part is an interface of its own here, with what they use of it.
export interface Electron {
  app: ElectronApp;
  clipboard: ElectronClipboard;
  protocol: ElectronProtocol;
}
