// Runs in the main process (see the top of main.ts): the system's desktop, which opens what the
// app asks it to, on the screen.
import { BrowserWindow, dialog, shell, type OpenDialogOptions, type WebContents } from 'electron';
import type { FolderChoice } from '../bridge.ts';
import { Desktop } from './desktop.main.ts';

export class RealDesktop extends Desktop {
  async openFile(file: string) {
    // openPath resolves with what went wrong, or '' once the file is open.
    const problem = await shell.openPath(file);
    if (problem) console.log(`Couldn't open ${file}: ${problem}`);
    return !problem;
  }

  showInFolder(file: string) {
    shell.showItemInFolder(file);
  }

  async pickFolder(page: WebContents, title: string, start?: string): Promise<FolderChoice> {
    const options: OpenDialogOptions = { title, properties: ['openDirectory'], ...(start !== undefined && { defaultPath: start }) };
    const win = BrowserWindow.fromWebContents(page);
    const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options);
    const folder = result.filePaths[0];
    return result.canceled || folder === undefined ? {} : { folder };
  }

  protected openInItsApp(url: string, logged: string) {
    shell.openExternal(url).catch((error: unknown) => console.log(`Couldn't open ${logged}: ${error instanceof Error ? error.message : error}`));
  }
}
