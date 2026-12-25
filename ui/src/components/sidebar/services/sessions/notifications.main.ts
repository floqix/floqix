// Runs in the main process (see the top of main.ts): the system's own notifications,
// such as Windows' toasts, that tell you Claude is done in a tab and waits for you, which
// notifications.ts beside this file asks for through window.notifications (see
// preload.ts). Electron's Notification shows each system's own kind, so this is the same
// on Windows, macOS and Linux.
//
// Windows shows notifications only from an app it knows through a Start Menu shortcut.
// As the app isn't installed, Electron makes that shortcut itself the first time the
// app shows a notification, named after the app (floqix). It starts electron.exe
// on its own, though, so opening it from the Start Menu shows Electron's welcome window
// rather than the app.
import { app, BrowserWindow, Notification } from 'electron';
import { Bridge } from '../../../../lib/bridge/bridge.main.ts';

export class Notifications {
  // An app started with --hidden (see main.ts) shows no notification and doesn't draw
  // your eye, but logs the notification it would have shown. Showing none also leaves
  // Windows' shortcut alone, which Electron points at the electron.exe of whichever copy
  // of the app showed a notification last, such as one in a worktree about to be deleted.
  private static readonly HIDDEN = app.commandLine.hasSwitch('hidden');

  // The notification on show for each tab, by the tab's ID. Each is kept until you
  // click it or the tab's next one takes its place, because Electron stops passing on the
  // click of a notification it has let go of. On Windows that includes one you click in
  // the notification centre, where it goes once it leaves the screen.
  private static readonly shown = new Map<number, Notification>();

  // Whether the app's window is asking for your attention (see attract).
  private static attracting = false;

  // Answers the page from the moment main.ts imports this file.
  static {
    // Shows the notification about the tab with the ID tabId (title, body), in place of
    // the tab's earlier one. Not while the app's window is focused: the sidebar shows it
    // then. Clicking it brings the window forward and has the page open the tab
    // ('notifications:open'). Meanwhile the app draws your eye (attract).
    Bridge.handle('notifications:show', (event, tabId, title, body) => {
      const win = BrowserWindow.fromWebContents(event.sender);
      if (!win || win.isFocused()) return;
      if (Notifications.HIDDEN) {
        console.log(`Hidden, so not showing the notification "${title}: ${body}"`);
        return;
      }
      Notifications.attract(win);
      Notifications.show(tabId, title, body, () => Notifications.openTab(win, tabId));
    });

    // The notifications go when the app quits. In the system's notification centre, a
    // click on one would then start bare Electron, not this app, as it isn't installed
    // (see above).
    app.on('before-quit', () => {
      for (const notification of Notifications.shown.values()) notification.close();
      Notifications.shown.clear();
    });
  }

  // Shows the system's notification (title, body) about the tab with the ID tabId, where
  // the system can show one, in place of the tab's earlier one (see shown), and calls
  // onClick when it's clicked.
  private static show(tabId: number, title: string, body: string, onClick: () => void) {
    if (!Notification.isSupported()) return;
    Notifications.shown.get(tabId)?.close();
    const notification = new Notification({ title, body });
    notification.on('click', () => {
      if (Notifications.shown.get(tabId) === notification) Notifications.shown.delete(tabId);
      onClick();
    });
    Notifications.shown.set(tabId, notification);
    notification.show();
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

  // Until you come back to the app, its window asks for your attention. Electron's
  // flashFrame does that on every system: its taskbar button flashes on Windows and
  // Linux, and its Dock icon keeps bouncing on macOS.
  private static attract(win: BrowserWindow) {
    if (Notifications.attracting) return;
    Notifications.attracting = true;
    win.flashFrame(true);
    win.once('focus', () => {
      Notifications.attracting = false;
      win.flashFrame(false);
    });
  }
}
