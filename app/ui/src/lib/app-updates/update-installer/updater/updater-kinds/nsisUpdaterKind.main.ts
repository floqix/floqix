// Runs in the main process (see UpdaterKinds): how a copy installed on Windows installs a
// version. The copy came from the NSIS installer (see electron-builder.ts), and a new version
// installs by running its NSIS installer silently as the app restarts.
import { UpdaterKind } from './updaterKind.main.ts';

export class NsisUpdaterKind extends UpdaterKind {
  newUpdater({ NsisUpdater }: typeof import('electron-updater')) {
    return new NsisUpdater();
  }
}
