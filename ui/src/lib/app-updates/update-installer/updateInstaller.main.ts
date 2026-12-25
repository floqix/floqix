// Runs in the main process (see appUpdates.main.ts, which answers the page for it):
// installs a version of the app in place of the one running, once you choose Update or Go
// back (see UpdateButton). It downloads the version's installer, and once that's ready,
// Restart to update quits the app, installs it and starts the app again; if the app quits
// first, it installs as the app quits. One version is on its way at a time: asking for
// another, or cancelling, as the update banner's ✕ does, drops the one before.
//
// Only a copy that can install a version itself does (see UpdaterKind): one installed on
// Windows, or on Linux from the AppImage or the .deb. On a Mac, until the app is signed
// with a Developer ID, and in a copy run from source, Update opens the version's release
// on GitHub, to download it there. Started with --mock-updater, a copy run from source
// installs through a mock that downloads nothing (MockUpdater), so Claude's checks
// and the e2e tests can show what an installed copy does.
// When installing a version that was ready fails, it's marked failed, so that its banner
// and Settings offer Try again, and its release on GitHub, rather than a Restart to update
// that does nothing.
import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';
import type { AppRelease, UpdateInstall } from '../../bridge.ts';
import { VersionNumbers } from '../../versionNumbers.ts';
import { MockUpdater } from './mockUpdater.main.ts';
import { RealUpdater } from './realUpdater.main.ts';
import type { Updater } from './Updater.main.ts';
import { UpdaterKind } from './updaterKind.main.ts';

export class UpdateInstaller {
  // What installs a version for this copy, or null when it can't (see above).
  private static readonly updater = UpdateInstaller.updaterForThisCopy();

  // The version on its way, or null for none. It changes in place as it comes, so that a
  // download dropped since it started can tell it's no longer the one on its way.
  private static current: UpdateInstall | null = null;

  // What to tell each time the version on its way, or how far it has come, changes.
  private static readonly listeners = new Set<() => void>();

  // What to do before the app restarts to install a version (see beforeRestart).
  private static readonly preparations: (() => Promise<void>)[] = [];

  // Hears when installing fails from the moment main.ts imports this file.
  static {
    UpdateInstaller.updater?.onError(UpdateInstaller.failReady);
  }

  // Whether this copy installs a version itself.
  static installsItself() {
    return UpdateInstaller.updater !== null;
  }

  // The version on its way, or null for none.
  static pending() {
    return UpdateInstaller.current;
  }

  // Calls listener each time the version on its way, or how far it has come, changes.
  static onChange(listener: () => void) {
    UpdateInstaller.listeners.add(listener);
  }

  // Starts installing release's version, whose installers and update file are at
  // filesUrl, in place of any other version on its way: downloads it. Nothing changes
  // while this version is already downloading or ready, or when this copy can't install a
  // version itself.
  static install(release: AppRelease, filesUrl: string) {
    const updater = UpdateInstaller.updater;
    const current = UpdateInstaller.current;
    if (!updater || (current && current.state !== 'failed' && VersionNumbers.isSame(current.release.version, release.version))) return;
    updater.cancel();
    const install: UpdateInstall = { release, state: 'downloading', percent: 0 };
    UpdateInstaller.changeTo(install);
    updater
      .download(release.version, filesUrl, (percent) => UpdateInstaller.advance(install, 'downloading', Math.floor(percent)))
      .then(() => UpdateInstaller.advance(install, 'ready', 100))
      .catch((error: unknown) => {
        if (UpdateInstaller.current === install) console.error(`Couldn't download Floqix ${release.version}:`, error);
        UpdateInstaller.advance(install, 'failed', install.percent);
      });
  }

  // Has prepare done before the app restarts to install a version, which waits for it, as
  // for the local backend to stop, whose program the installer replaces.
  static beforeRestart(prepare: () => Promise<void>) {
    UpdateInstaller.preparations.push(prepare);
  }

  // Quits the app, installs the version on its way and starts the app again, once that
  // version is ready.
  static async restart() {
    if (UpdateInstaller.current?.state !== 'ready') return;
    await Promise.all(UpdateInstaller.preparations.map((prepare) => prepare()));
    if (UpdateInstaller.current?.state === 'ready') UpdateInstaller.updater?.restart();
  }

  // Drops the version on its way: stops its download, or keeps it from installing as the
  // app quits.
  static cancel() {
    UpdateInstaller.updater?.cancel();
    UpdateInstaller.changeTo(null);
  }

  // Marks the version on its way failed when it was ready to install, as installing it
  // failed with error (see Updater.onError). A failure while it downloads is the
  // download's own, which install sees.
  private static failReady(error: unknown) {
    const current = UpdateInstaller.current;
    if (current?.state !== 'ready') return;
    console.error(`Couldn't install Floqix ${current.release.version}:`, error);
    UpdateInstaller.advance(current, 'failed', current.percent);
  }

  // Has install be in state, with percent of it come, while it's still the version on its
  // way, and tells the listeners when that changes it.
  private static advance(install: UpdateInstall, state: UpdateInstall['state'], percent: number) {
    if (UpdateInstaller.current !== install || (install.state === state && install.percent === percent)) return;
    install.state = state;
    install.percent = percent;
    UpdateInstaller.tell();
  }

  // Has install be the version on its way, or none for null, and tells the listeners.
  private static changeTo(install: UpdateInstall | null) {
    UpdateInstaller.current = install;
    UpdateInstaller.tell();
  }

  private static tell() {
    for (const listener of UpdateInstaller.listeners) listener();
  }

  // What installs a version for this copy: the mock, for a copy started with
  // --mock-updater, whose downloads stop halfway with --mock-updater=offline; or else
  // electron-updater's updater for how the copy was installed; or null when it can't
  // install a version itself (see UpdaterKind).
  private static updaterForThisCopy(): Updater | null {
    if (app.commandLine.hasSwitch('mock-updater')) return new MockUpdater(app.commandLine.getSwitchValue('mock-updater') === 'offline');
    const kind = UpdaterKind.of(process.platform, app.isPackaged, process.env.APPIMAGE, UpdateInstaller.packageType());
    return kind ? new RealUpdater(kind) : null;
  }

  // What electron-builder's package-type file, in the app's resources, says the copy was
  // installed from, such as deb, or undefined when there's none, as only a copy installed
  // from a Linux package has one.
  private static packageType(): string | undefined {
    try {
      return fs.readFileSync(path.join(process.resourcesPath, 'package-type'), 'utf8').trim();
    } catch {
      return undefined;
    }
  }
}
