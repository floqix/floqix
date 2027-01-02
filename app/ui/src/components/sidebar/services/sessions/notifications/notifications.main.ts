// Runs in the main process (see the top of main.ts): the notifications that tell you Claude is
// done in a tab and waits for you, which notifications.ts beside this file asks for through
// window.notifications (see preload.ts). They're the system's own (see SystemNotifications),
// and clicking one opens its tab.
import { BrowserWindow } from 'electron';
import { Bridge } from '../../../../../lib/bridge/bridge.main.ts';
import { SystemNotificationsProvider } from './system-notifications/systemNotificationsProvider.main.ts';

export class Notifications {
  private static readonly system = SystemNotificationsProvider.get();

  // Answers the page from the moment main.ts imports this file.
  static {
    // Shows the notification about the tab with the ID tabId (title, body), in place of
    // the tab's earlier one. Not while the app's window is focused: the sidebar shows it
    // then. Clicking it brings the window forward and has the page open the tab
    // ('notifications:open').
    Bridge.handle('notifications:show', (event, tabId, title, body) => {
      const win = BrowserWindow.fromWebContents(event.sender);
      if (!win || win.isFocused()) return;
      Notifications.system.show(win, tabId, title, body, () => Notifications.openTab(win, tabId));
    });
  }

  // Brings win forward and has its page open the tab with the ID tabId, unless the window
  // has gone.
  private static openTab(win: BrowserWindow, tabId: number) {
    if (win.isDestroyed()) return;
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
    Bridge.send(win.webContents, 'notifications:open', tabId);
  }
}
