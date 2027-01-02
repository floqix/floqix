// Runs in the main process (see appUpdates.main.ts, which answers the page for it):
// installs a version of the app in place of the one running, once you choose Update or Go
// back (see UpdateButton). It downloads the version's installer, and once that's ready,
// Restart to update quits the app, installs it and starts the app again; if the app quits
// first, it installs as the app quits. One version is on its way at a time: asking for
// another, or cancelling, as the update banner's ✕ does, drops the one before.
//
// Only a copy that can install a version itself does (see UpdaterProvider): one installed on
// Windows or macOS, or on Linux from the AppImage or the .deb. In a copy run from source,
// Update opens the version's release on GitHub, to download it there.
// When installing a version that was ready fails, it's marked failed, so that its banner
// and Settings offer Try again, and its release on GitHub, rather than a Restart to update
// that does nothing.
import type { AppRelease, UpdateInstall } from '../../bridge.ts';
import { VersionNumbers } from '../../versionNumbers.ts';
import { UpdaterProvider } from './updater/updaterProvider.main.ts';

export class UpdateInstaller {
  // What installs a version for this copy, where it can (see above).
  private static readonly updater = UpdaterProvider.get();

  // The version on its way, left out for none. It changes in place as it comes, so that a
  // download dropped since it started can tell it's no longer the one on its way.
  private static current?: UpdateInstall;

  // What to tell each time the version on its way, or how far it has come, changes.
  private static readonly listeners = new Set<() => void>();

  // Hears when installing fails from the moment main.ts imports this file.
  static {
    UpdateInstaller.updater.onError(UpdateInstaller.failReady);
  }

  // Whether this copy installs a version itself.
  static installsItself() {
    return UpdateInstaller.updater.installsItself();
  }

  // The version on its way, if there is one.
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
    if (!updater.installsItself() || (current && current.state !== 'failed' && VersionNumbers.isSame(current.release.version, release.version))) return;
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

  // Quits the app, installs the version on its way and starts the app again, once that
  // version is ready.
  static restart() {
    if (UpdateInstaller.current?.state === 'ready') UpdateInstaller.updater.restart();
  }

  // Drops the version on its way: stops its download, or keeps it from installing as the
  // app quits.
  static cancel() {
    UpdateInstaller.updater.cancel();
    UpdateInstaller.changeTo();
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

  // Has install be the version on its way, or none when it is left out, and tells the listeners.
  private static changeTo(install?: UpdateInstall) {
    UpdateInstaller.current = install;
    UpdateInstaller.tell();
  }

  private static tell() {
    for (const listener of UpdateInstaller.listeners) listener();
  }
}
