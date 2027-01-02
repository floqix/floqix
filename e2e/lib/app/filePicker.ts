import type { DevTools } from '../dev-tools/devTools.ts';
import { TimeLimit } from '../timeLimit.ts';

// The page's file picker, which a test answers with the files it gives, rather than let
// the system's file picker come up on the screen.
export class FilePicker {
  // How long the picker may take to open once asked.
  private static readonly OPEN_MS = 30_000;

  // Does open, which opens the file picker of page, such as a click on Files, and picks
  // files there, each by its path.
  static async pick(page: DevTools, files: string[], open: () => Promise<void>) {
    await page.send('Page.setInterceptFileChooserDialog', { enabled: true });
    try {
      const opened = page.next('Page.fileChooserOpened');
      await open();
      // As the protocol says Page.fileChooserOpened comes.
      const { backendNodeId } = (await TimeLimit.on(opened, FilePicker.OPEN_MS, `The page's file picker didn't open within ${FilePicker.OPEN_MS / 1000} seconds.`)) as { backendNodeId: number };
      await page.send('DOM.setFileInputFiles', { files, backendNodeId });
    } finally {
      await page.send('Page.setInterceptFileChooserDialog', { enabled: false });
    }
  }
}
