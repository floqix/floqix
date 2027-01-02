// Runs in the main process (see the top of main.ts): a mock of the system's desktop, in an app
// started with --hidden, which opens nothing on the screen: it only logs what it would open.
// Its folder picker answers with the folder given as --pick-folder=<folder>, so a check can
// pick one, or with none.
import type { WebContents } from 'electron';
import type { FolderChoice } from '../bridge.ts';
import { Desktop } from './desktop.main.ts';

export class MockDesktop extends Desktop {
  // The folder that its folder picker answers with, or '' for none.
  private readonly picked: string;

  constructor(picked: string) {
    super();
    this.picked = picked;
  }

  async openFile(file: string) {
    console.log(`Hidden, so not opening ${file}`);
    return true;
  }

  showInFolder(file: string) {
    console.log(`Hidden, so not showing ${file}`);
  }

  async pickFolder(_page: WebContents, _title: string): Promise<FolderChoice> {
    console.log(`Hidden, so not showing the folder picker; picking ${this.picked || 'nothing'}`);
    return this.picked ? { folder: this.picked } : {};
  }

  protected openInItsApp(_url: string, logged: string) {
    console.log(`Hidden, so not opening ${logged}`);
  }
}
