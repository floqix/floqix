// Runs in the main process (see the top of main.ts): the base class of the system's desktop,
// where the app opens what opens outside its window: a web or mail link in the default browser
// or mail app, a file in the app the system opens it with, the file manager at a file, and the
// folder picker. The real one (RealDesktop) opens them, and a mock of it, in an app started
// with --hidden (MockDesktop), opens none, as each would come up on the screen.
// DesktopProvider says which of them the app has.
import type { WebContents } from 'electron';
import type { FolderChoice } from '../bridge.ts';

export abstract class Desktop {
  // The links it opens: web and mail ones.
  private static readonly OPENED = /^(https?|mailto):/i;

  // Whether url is a link that openLink opens.
  static opensLink(url: string) {
    return Desktop.OPENED.test(url);
  }

  // Opens a web or mail link, such as one in Claude's reply, in the default browser or mail
  // app. Other kinds of link are ignored rather than handed to the system. logged is what a
  // log says of it, for one that holds what a log shouldn't.
  openLink(url: string, logged = url) {
    if (Desktop.opensLink(url)) this.openInItsApp(url, logged);
  }

  // Opens file, or a folder, in the app the system opens it with, and resolves with whether
  // it's open: it isn't when the system has no app for it.
  abstract openFile(file: string): Promise<boolean>;

  // Opens the system's file manager at the folder that file, or a folder, is in, with it
  // picked out.
  abstract showInFolder(file: string): void;

  // Opens the system's folder picker, titled title, over the window of the page that asked
  // (page), in the folder start when it's given, and resolves with the folder picked, if
  // any (see FolderChoice).
  abstract pickFolder(page: WebContents, title: string, start?: string): Promise<FolderChoice>;

  // Opens url, a web or mail link, in the default browser or mail app. A log says logged of it.
  protected abstract openInItsApp(url: string, logged: string): void;
}
