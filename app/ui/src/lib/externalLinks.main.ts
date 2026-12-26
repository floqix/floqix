// Runs in the main process (see the top of main.ts): the links followed in the app's
// window, which open outside it, in the default browser or mail app, so that the window
// always shows the app: a clicked link never replaces the page or opens a second window.
import { app, shell, type BrowserWindow, type WebFrameMain } from 'electron';

export class ExternalLinks {
  // An app started with --hidden (see main.ts) opens no link, as the browser would come up
  // on the screen: it only logs it.
  private static readonly HIDDEN = app.commandLine.hasSwitch('hidden');

  // The links that open outside the window: web and mail ones.
  private static readonly OPENED = /^(https?|mailto):/i;

  // Has each link that would take win's page away, or the page in one of its frames, or
  // open a second window, open outside it instead (see open). Only the page reloading
  // itself goes ahead, as it does under the dev server when a change can't be swapped in.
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
    win.webContents.on('will-frame-navigate', (event) => {
      const { url, frame } = event;
      if (frame?.parent !== win.webContents.mainFrame || !ExternalLinks.OPENED.test(url)) return;
      event.preventDefault();
      void ExternalLinks.openIfClicked(url, frame);
    });
  }

  // Opens url, where a frame in the page, such as a preview's (see PreviewFrame), would
  // have gone in place of its own page, if you clicked in the frame just before, as on a
  // link: a page's own script can't open the browser by itself. The frames inside that page
  // are its own, and go where it has them go.
  private static async openIfClicked(url: string, frame: WebFrameMain) {
    const clicked = await frame.executeJavaScript('navigator.userActivation.isActive').catch(() => false);
    if (clicked) ExternalLinks.open(url);
  }

  // Opens a web or mail link, such as one in Claude's reply, in the default browser or
  // mail app. Other kinds of link are ignored rather than handed to the system. A link to
  // a file or folder in a reply never comes here: ReplyMarkdown.main.ts opens it. logged is
  // what a hidden app logs of it, for one that holds what a log shouldn't.
  static open(url: string, logged = url) {
    if (!ExternalLinks.OPENED.test(url)) return;
    if (ExternalLinks.HIDDEN) console.log(`Hidden, so not opening ${logged}`);
    else shell.openExternal(url);
  }
}
