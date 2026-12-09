import type { Unsubscribe } from '../bridge.ts';

// The window, for the title bar the page draws on Windows, where the window has none of
// its own (see WindowTitlebar.main.ts).
export interface AppWindowBridge {
  // The system, as Node names it: 'win32' on Windows.
  platform: string;
  minimize(): Promise<void>;
  toggleMaximize(): Promise<void>;
  close(): Promise<void>;
  isMaximized(): Promise<boolean>;
  // Calls listener(maximized) each time the window is maximized or restored.
  onMaximizedChange(listener: (maximized: boolean) => void): Unsubscribe;
}
