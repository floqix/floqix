// Runs in the main process (see updateInstaller.main.ts): the base class of what installs a
// version of the app in place of the one running (see UpdateInstaller): electron-updater's
// updater for how this copy was installed (RealUpdater), or, for a copy started with
// --mock-updater, a mock of it that downloads and installs nothing (MockUpdater). A copy that
// can't install a version itself has one that does neither (NoUpdater). UpdaterProvider says
// which of them this copy has.
export abstract class Updater {
  // Whether it can install a version.
  installsItself() {
    return true;
  }

  // Downloads the installer of version from its release's files (filesUrl, the folder on
  // GitHub that holds its installers and its update file), calling onProgress with how
  // much of it has come, in percent, and resolves once it's ready to install. From then
  // until cancel, it installs as the app quits. Rejects when it can't download it, such as
  // while offline, when the installer isn't signed by whoever signs the app, or when
  // cancel stops it.
  abstract download(version: string, filesUrl: string, onProgress: (percent: number) => void): Promise<void>;

  // Stops a download under way, and keeps the app from installing what one got ready as it
  // quits, where it still can (see MacUpdaterKind).
  abstract cancel(): void;

  // Quits the app, installs the version the last download got ready, and starts the app
  // again.
  abstract restart(): void;

  // Calls listener with what went wrong each time installing fails, even once a download
  // is ready: on a Mac, Squirrel.Mac checks the version's signature only once it has it,
  // and on any system, its installer may not run as the app restarts, such as when you
  // cancel Linux's password prompt.
  abstract onError(listener: (error: unknown) => void): void;
}
