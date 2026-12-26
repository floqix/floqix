import type { Unsubscribe } from '../bridge.ts';

// A notification from the system that Claude is done in a tab and waits for you (see
// notifications.main.ts).
export interface NotificationsBridge {
  // Shows one about the tab with the ID tabId, unless the app's window is focused.
  show(tabId: number, title: string, body: string): Promise<void>;
  // Calls listener(tabId) when you click one, which brings the window forward.
  onOpen(listener: (tabId: number) => void): Unsubscribe;
}
