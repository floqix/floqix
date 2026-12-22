// What installs a version of the app in place of the one running (see UpdateInstaller in
// updateInstaller.main.ts): electron-updater's updater for how this copy was installed
// (RealUpdater), or, for a copy started with --mock-updater, a stand-in for it that
// downloads and installs nothing (MockUpdater).
export interface Updater {
  // Downloads the installer of version from its release's files (filesUrl, the folder on
  // GitHub that holds its installers and its update file), calling onProgress with how
  // much of it has come, in percent, and resolves once it's ready to install. From then
  // until cancel, it installs as the app quits. Rejects when it can't download it, such as
  // while offline, when the installer isn't signed by whoever signs the app, or when
  // cancel stops it.
  download(version: string, filesUrl: string, onProgress: (percent: number) => void): Promise<void>;
  // Stops a download under way, and keeps the app from installing what one got ready as it
  // quits.
  cancel(): void;
  // Quits the app, installs the version the last download got ready, and starts the app
  // again.
  restart(): void;
}
