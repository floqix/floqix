// Runs in the main process (see UpdaterKinds): the base class of each way an installed copy
// of the app can install a version in place of itself, through the updater electron-updater
// has for it: NsisUpdaterKind, MacUpdaterKind, AppImageUpdaterKind and DebUpdaterKind.
import type { AppUpdater } from 'electron-updater';

export abstract class UpdaterKind {
  // Makes electron-updater's updater of this kind, from electron-updater once it's loaded.
  abstract newUpdater(electronUpdater: typeof import('electron-updater')): AppUpdater;
}
