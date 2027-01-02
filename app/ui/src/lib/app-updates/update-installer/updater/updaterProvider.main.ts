// Runs in the main process (see the top of main.ts): says what installs a version of the app in
// place of the one running: electron-updater's updater for how this copy was installed; none,
// for a copy that can't install one itself, such as one run from source (see UpdaterKinds); or
// in an app started with --mock-updater, a mock that downloads nothing, so that Claude's checks
// and the e2e tests can show what an installed copy does.
import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';
import { AppFlags } from '../../../app-flags/appFlags.main.ts';
import { MockUpdater } from './mockUpdater.main.ts';
import { NoUpdater } from './noUpdater.main.ts';
import { RealUpdater } from './realUpdater.main.ts';
import { UpdaterKinds } from './updater-kinds/updaterKinds.main.ts';
import type { Updater } from './updater.main.ts';

export class UpdaterProvider {
  // What installs a version for this copy. With --mock-updater=offline, its downloads stop
  // halfway.
  static get(): Updater {
    if (AppFlags.MOCK_UPDATER.isGiven()) return new MockUpdater(AppFlags.MOCK_UPDATER.value() === 'offline');
    const kind = UpdaterKinds.of({ system: process.platform, packaged: app.isPackaged, appImage: process.env.APPIMAGE, packageType: UpdaterProvider.packageType() });
    return kind ? new RealUpdater(kind) : new NoUpdater();
  }

  // What electron-builder's package-type file, in the app's resources, says the copy was
  // installed from, such as deb, or undefined when there's none, as only a copy installed
  // from a Linux package has one.
  private static packageType() {
    try {
      return fs.readFileSync(path.join(process.resourcesPath, 'package-type'), 'utf8').trim();
    } catch {
      return undefined;
    }
  }
}
