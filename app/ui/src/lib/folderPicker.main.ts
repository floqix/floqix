// Runs in the main process (see the top of main.ts): the system's folder picker, which the
// New project dialog's Browse… and the Skills page's Add skills open (see
// NewProjectDialog.main.ts and SkillsPage.main.ts).
import { BrowserWindow, dialog, type OpenDialogOptions, type WebContents } from 'electron';

export class FolderPicker {
  // Opens the system's folder picker, titled title, over the window of the page that asked
  // (page), in the folder start when it's given, and resolves with the folder picked, or
  // null when none was.
  static async pick(page: WebContents, title: string, start?: string): Promise<string | null> {
    const options: OpenDialogOptions = { title, properties: ['openDirectory'], ...(start !== undefined && { defaultPath: start }) };
    const win = BrowserWindow.fromWebContents(page);
    const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options);
    return result.canceled ? null : (result.filePaths[0] ?? null);
  }
}
