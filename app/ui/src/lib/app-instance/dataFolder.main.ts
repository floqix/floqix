// Runs in the main process (see the top of main.ts): the folder the app keeps its data
// in, its sessions, settings, window place and the page's storage, which main.ts gives
// Electron as the app starts. The app was called agentic-ide before it was Floqix, and
// its folder was named after it, so the first start after the rename moves the folder
// over to the new name, and nothing you had open is lost.
import fs from 'node:fs';
import path from 'node:path';

export class DataFolder {
  // The app's name before it was Floqix.
  private static readonly OLD_NAME = 'agentic-ide';

  // The app's data folder in appData, the system's folder for apps' data (%APPDATA% on
  // Windows): named name, the app's, or name-instance for a copy started with
  // --instance=<instance> (see AppInstance). When it doesn't exist yet but the old name's
  // does, such as agentic-ide or agentic-ide-canary, that one is moved over first. A move
  // that fails, such as while a copy of the app from before the rename still runs and
  // holds its files open, leaves the data where it is: the app runs on the old folder
  // this time, and moves it at a later start.
  static take(appData: string, name: string, instance?: string): string {
    const suffix = instance ? `-${instance}` : '';
    const folder = path.join(appData, name + suffix);
    const old = path.join(appData, DataFolder.OLD_NAME + suffix);
    if (fs.existsSync(folder) || !fs.existsSync(old)) return folder;
    try {
      fs.renameSync(old, folder);
      return folder;
    } catch (error) {
      console.error(`Couldn't move the app's data from ${old} to ${folder}, so the app uses it there for now:`, error);
      return old;
    }
  }
}
