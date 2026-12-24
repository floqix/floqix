// Runs in the main process (see the top of main.ts): the links followed in the app's
// window, which open outside it, in the default browser or mail app, so that the window
// always shows the app: a clicked link never replaces the page or opens a second window.
import { app, shell, type BrowserWindow } from 'electron';

export class ExternalLinks {
  // An app started with --hidden (see main.ts) opens no link, as the browser would come up
  // on the screen: it only logs it.
  private static readonly HIDDEN = app.commandLine.hasSwitch('hidden');

  // Has each link that would take win's page away, or open a second window, open outside
  // it instead (see open). Only the page reloading itself goes ahead, as it does under the
  // dev server when a change can't be swapped in.
  static openOutside(win: BrowserWindow) {
    win.webContents.on('will-navigate', (event, url) => {
      if (url === win.webContents.getURL()) return;
      event.preventDefault();
      ExternalLinks.open(url);
    });
    win.webContents.setWindowOpenHandler(({ url }) => {
      ExternalLinks.open(url);
      return { action: 'deny' };
    });
  }

  // Opens a web or mail link, such as one in Claude's reply, in the default browser or
  // mail app. Other kinds of link are ignored rather than handed to the system. A link to
  // a file or folder in a reply never comes here: ReplyMarkdown.main.ts opens it. logged is
  // what a hidden app logs of it, for one that holds what a log shouldn't.
  static open(url: string, logged = url) {
    if (!/^(https?|mailto):/i.test(url)) return;
    if (ExternalLinks.HIDDEN) console.log(`Hidden, so not opening ${logged}`);
    else shell.openExternal(url);
  }
}
