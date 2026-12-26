// Runs in the main process (see updateInstaller.main.ts): an Updater that installs a
// version of the app through electron-updater, electron-builder's own updater, with its
// updater for how this copy was installed (see UpdaterKind). It reads the version's update
// file from the version's release, such as latest.yml, which names the installer for this
// system with its SHA-512, downloads that installer into the app's cache of updates and
// checks it against that, and on Windows that it's signed by whoever the app's own
// app-update.yml names (see electron-builder.ts). Then it runs it as the app restarts, or
// as it quits. On a Mac, the installer is the version's zip, which it hands to Squirrel.Mac
// as it downloads, which checks that it's signed with the same Developer ID as the app
// running, and installs it as the app restarts or quits.
//
// electron-updater is loaded once the first download starts, so the app starts no slower
// for it.
import type { AppUpdater, ProgressInfo } from 'electron-updater';
import { VersionNumbers } from '../../../versionNumbers.ts';
import { Updater } from './updater.main.ts';
import type { UpdaterName } from '../updaterKind.main.ts';

export class RealUpdater extends Updater {
  private readonly kind: UpdaterName;

  // electron-updater's updater, once the first download has loaded it.
  private updater: AppUpdater | null = null;

  // What stops the last download asked for, and that download, which the next one waits
  // for, as electron-updater downloads one version at a time.
  private stop = new AbortController();
  private downloading: Promise<void> = Promise.resolve();

  // What to tell when installing fails (see onError).
  private readonly errorListeners = new Set<(error: unknown) => void>();

  // An Updater with electron-updater's updater named kind.
  constructor(kind: UpdaterName) {
    super();
    this.kind = kind;
  }

  download(version: string, filesUrl: string, onProgress: (percent: number) => void) {
    const stop = new AbortController();
    this.stop = stop;
    const before = this.downloading;
    this.downloading = before.catch(() => {}).then(() => this.downloadOnce(version, filesUrl, onProgress, stop.signal));
    return this.downloading;
  }

  cancel() {
    this.stop.abort();
    if (this.updater) this.updater.autoInstallOnAppQuit = false;
  }

  restart() {
    // Silently, as the installer it downloaded installs over the app as it is, then
    // starts the app again.
    this.updater?.quitAndInstall(true, true);
  }

  onError(listener: (error: unknown) => void) {
    this.errorListeners.add(listener);
  }

  // Downloads version's installer from the release's files at filesUrl, as download says,
  // once the download before it has ended, unless stopped has been, before or during it.
  private async downloadOnce(version: string, filesUrl: string, onProgress: (percent: number) => void, stopped: AbortSignal) {
    const updater = await this.loaded();
    // The release's own folder, rather than electron-updater's way of finding the latest
    // release, as the app has chosen the version: GitHub's latest, or an earlier one to go
    // back to. GitHub doesn't serve several ranges of a file in one answer.
    updater.setFeedURL({ provider: 'generic', url: filesUrl, useMultipleRangeRequest: false });
    const found = await updater.checkForUpdates();
    stopped.throwIfAborted();
    if (!found?.isUpdateAvailable || !VersionNumbers.isSame(found.updateInfo.version, version)) {
      throw new Error(`The update file at ${filesUrl} isn't for Floqix ${version}.`);
    }
    const { CancellationToken } = await RealUpdater.electronUpdater();
    const stopping = new CancellationToken();
    stopped.addEventListener('abort', () => stopping.cancel());
    function handleProgress(progress: ProgressInfo) {
      onProgress(progress.percent);
    }
    updater.on('download-progress', handleProgress);
    // Set before the download ends, as electron-updater looks at it then: on Windows and
    // Linux, to have the version install as the app quits, and on a Mac, to hand it to
    // Squirrel.Mac at once, so that Restart to update needn't wait for it.
    updater.autoInstallOnAppQuit = true;
    try {
      await updater.downloadUpdate(stopping);
    } finally {
      updater.off('download-progress', handleProgress);
    }
    stopped.throwIfAborted();
  }

  // electron-updater's updater named kind, made the first time it's needed, which
  // downloads only when asked, installs as the app quits only what a download got ready
  // (see downloadOnce and cancel), installs an older version as it does a newer one, to go
  // back to it, and tells errorListeners what goes wrong.
  private async loaded(): Promise<AppUpdater> {
    if (this.updater) return this.updater;
    const { NsisUpdater, MacUpdater, AppImageUpdater, DebUpdater } = await RealUpdater.electronUpdater();
    const updaters = { nsis: NsisUpdater, mac: MacUpdater, 'app-image': AppImageUpdater, deb: DebUpdater };
    const updater: AppUpdater = new updaters[this.kind]();
    updater.autoDownload = false;
    updater.autoInstallOnAppQuit = false;
    updater.allowDowngrade = true;
    updater.on('error', (error) => {
      for (const listener of this.errorListeners) listener(error);
    });
    this.updater = updater;
    return updater;
  }

  // electron-updater, loaded. It's CommonJS, so Node hands an import all it exports as
  // its default.
  private static async electronUpdater() {
    return (await import('electron-updater')).default;
  }
}
