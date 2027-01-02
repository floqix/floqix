// Runs in the main process (see the top of main.ts): the system's own notifications. Electron's
// Notification shows each system's own kind, so this is the same on Windows, macOS and Linux.
//
// Windows shows notifications only from an app it knows through a Start Menu shortcut.
// As the app isn't installed, Electron makes that shortcut itself the first time the
// app shows a notification, named after the app (floqix). It starts electron.exe
// on its own, though, so opening it from the Start Menu shows Electron's welcome window
// rather than the app.
import { app, Notification, type BrowserWindow } from 'electron';
import { SystemNotifications } from './systemNotifications.main.ts';

export class RealSystemNotifications extends SystemNotifications {
  // The notification on show for each tab, by the tab's ID. Each is kept until you
  // click it or the tab's next one takes its place, because Electron stops passing on the
  // click of a notification it has let go of. On Windows that includes one you click in
  // the notification centre, where it goes once it leaves the screen.
  private readonly shown = new Map<number, Notification>();

  // Whether the app's window is asking for your attention (see attract).
  private attracting = false;

  // The notifications go when the app quits. In the system's notification centre, a click on
  // one would then start bare Electron, not this app, as it isn't installed (see above).
  constructor() {
    super();
    app.on('before-quit', () => {
      for (const notification of this.shown.values()) notification.close();
      this.shown.clear();
    });
  }

  // It shows none where the system can't show one.
  show(win: BrowserWindow, tabId: number, title: string, body: string, onClick: () => void) {
    this.attract(win);
    if (!Notification.isSupported()) return;
    this.shown.get(tabId)?.close();
    const notification = new Notification({ title, body });
    notification.on('click', () => {
      if (this.shown.get(tabId) === notification) this.shown.delete(tabId);
      onClick();
    });
    this.shown.set(tabId, notification);
    notification.show();
  }

  // Until you come back to the app, its window asks for your attention. Electron's
  // flashFrame does that on every system: its taskbar button flashes on Windows and
  // Linux, and its Dock icon keeps bouncing on macOS.
  private attract(win: BrowserWindow) {
    if (this.attracting) return;
    this.attracting = true;
    win.flashFrame(true);
    win.once('focus', () => {
      this.attracting = false;
      win.flashFrame(false);
    });
  }
}
