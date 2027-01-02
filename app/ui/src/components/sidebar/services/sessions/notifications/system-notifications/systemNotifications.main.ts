// Runs in the main process (see the top of main.ts): the base class of the system's own
// notifications about the app's tabs, such as Windows' toasts: the real ones
// (RealSystemNotifications), and a mock of them, in an app started with --hidden
// (MockSystemNotifications), which shows none, as they'd come up on the screen.
// SystemNotificationsProvider says which of them the app has.
import type { BrowserWindow } from 'electron';

export abstract class SystemNotifications {
  // Shows a notification (title, body) about the tab with the ID tabId, in place of the tab's
  // earlier one, and has win, the app's window, ask for your attention until you come back to
  // it. Calls onClick when the notification is clicked.
  abstract show(win: BrowserWindow, tabId: number, title: string, body: string, onClick: () => void): void;
}
