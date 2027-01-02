import type { ElectronSession } from './ElectronSession.ts';
import type { PageDebugger } from './PageDebugger.ts';

// A page, as Electron's main process has it (see ElectronApp): what kind it is (getType), such as
// 'window' or 'offscreen', its DevTools, its session, and how many frames a second it draws while it's
// offscreen.
export interface WebContents {
  debugger: PageDebugger;
  session: ElectronSession;
  getType(): string;
  setFrameRate(framesPerSecond: number): void;
}
