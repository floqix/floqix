// Runs in the main process (see UpdaterKinds): how a copy installed from the .deb, on Linux,
// installs a version. It installs the new .deb with dpkg, through the system's password
// prompt, as the user agreed.
import { UpdaterKind } from './updaterKind.main.ts';

export class DebUpdaterKind extends UpdaterKind {
  newUpdater({ DebUpdater }: typeof import('electron-updater')) {
    return new DebUpdater();
  }
}
