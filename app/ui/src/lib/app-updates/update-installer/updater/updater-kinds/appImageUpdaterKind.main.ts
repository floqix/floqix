// Runs in the main process (see UpdaterKinds): how an AppImage, on Linux, installs a version.
// It puts the new AppImage in its own file's place, with no password.
import { UpdaterKind } from './updaterKind.main.ts';

export class AppImageUpdaterKind extends UpdaterKind {
  newUpdater({ AppImageUpdater }: typeof import('electron-updater')) {
    return new AppImageUpdater();
  }
}
