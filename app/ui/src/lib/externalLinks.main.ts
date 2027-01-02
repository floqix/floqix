// Runs in the main process (see the top of main.ts): the links followed in the app's
// window, which open outside it, in the default browser or mail app (see Desktop), so that
// the window always shows the app: a clicked link never replaces the page or opens a second
// window. A link to a file or folder in a reply never comes here: ReplyMarkdown.main.ts opens
// it.
import type { BrowserWindow, WebFrameMain } from 'electron';
import { Desktop } from './desktop/desktop.main.ts';
import { DesktopProvider } from './desktop/desktopProvider.main.ts';

export class ExternalLinks {
  // Has each link that would take win's page away, or the page in one of its frames, or
  // open a second window, open outside it instead. Only the page reloading itself goes
  // ahead, as it does under the dev server when a change can't be swapped in.
  static openOutside(win: BrowserWindow) {
    win.webContents.on('will-navigate', (event, url) => {
      if (url === win.webContents.getURL()) return;
      event.preventDefault();
      DesktopProvider.get().openLink(url);
    });
    win.webContents.setWindowOpenHandler(({ url }) => {
      DesktopProvider.get().openLink(url);
      return { action: 'deny' };
    });
    win.webContents.on('will-frame-navigate', (event) => {
      const { url, frame } = event;
      if (frame?.parent !== win.webContents.mainFrame || !Desktop.opensLink(url)) return;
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
    if (clicked) DesktopProvider.get().openLink(url);
  }
}
