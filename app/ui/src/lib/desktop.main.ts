// Runs in the main process (see the top of main.ts): what the app opens outside its window,
// on the system's desktop: a web or mail link in the default browser or mail app, a file in
// the app the system opens it with, the file manager at a file, and the folder picker.
//
// An app started with --hidden (see main.ts) opens none of these, as each would come up on
// the screen: it only logs what it would open. Its folder picker answers with the folder
// given as --pick-folder=<folder>, so a check can pick one, or with none.
import { app, BrowserWindow, dialog, shell, type OpenDialogOptions, type WebContents } from 'electron';
import type { FolderChoice } from './bridge.ts';

export class Desktop {
  private static readonly HIDDEN = app.commandLine.hasSwitch('hidden');
  private static readonly PICKED = app.commandLine.getSwitchValue('pick-folder');

  // The links it opens: web and mail ones.
  private static readonly OPENED = /^(https?|mailto):/i;

  // Whether url is a link that openLink opens.
  static opensLink(url: string) {
    return Desktop.OPENED.test(url);
  }

  // Opens a web or mail link, such as one in Claude's reply, in the default browser or mail
  // app. Other kinds of link are ignored rather than handed to the system. logged is what a
  // hidden app logs of it, for one that holds what a log shouldn't.
  static openLink(url: string, logged = url) {
    if (!Desktop.opensLink(url)) return;
    if (Desktop.HIDDEN) console.log(`Hidden, so not opening ${logged}`);
    else shell.openExternal(url);
  }

  // Opens file, or a folder, in the app the system opens it with, and resolves with whether
  // it's open: it isn't when the system has no app for it.
  static async openFile(file: string): Promise<boolean> {
    if (Desktop.HIDDEN) {
      console.log(`Hidden, so not opening ${file}`);
      return true;
    }
    // openPath resolves with what went wrong, or '' once the file is open.
    const problem = await shell.openPath(file);
    if (problem) console.log(`Couldn't open ${file}: ${problem}`);
    return !problem;
  }

  // Opens the system's file manager at the folder that file, or a folder, is in, with it
  // picked out.
  static showInFolder(file: string) {
    if (Desktop.HIDDEN) console.log(`Hidden, so not showing ${file}`);
    else shell.showItemInFolder(file);
  }

  // Opens the system's folder picker, titled title, over the window of the page that asked
  // (page), in the folder start when it's given, and resolves with the folder picked, if
  // any (see FolderChoice).
  static async pickFolder(page: WebContents, title: string, start?: string): Promise<FolderChoice> {
    if (Desktop.HIDDEN) {
      console.log(`Hidden, so not showing the folder picker; picking ${Desktop.PICKED || 'nothing'}`);
      return Desktop.PICKED ? { folder: Desktop.PICKED } : {};
    }
    const options: OpenDialogOptions = { title, properties: ['openDirectory'], ...(start !== undefined && { defaultPath: start }) };
    const win = BrowserWindow.fromWebContents(page);
    const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options);
    const folder = result.filePaths[0];
    return result.canceled || folder === undefined ? {} : { folder };
  }
}
