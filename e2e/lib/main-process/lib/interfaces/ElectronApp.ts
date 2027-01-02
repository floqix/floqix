import type { WebContents } from './WebContents.ts';

// Electron's app module (see Electron): when it's ready, each page as it's made, and the folder that it
// keeps the app's data in.
export interface ElectronApp {
  whenReady(): Promise<void>;
  on(event: 'web-contents-created', listener: (event: unknown, contents: WebContents) => void): void;
  getPath(name: 'userData'): string;
}
