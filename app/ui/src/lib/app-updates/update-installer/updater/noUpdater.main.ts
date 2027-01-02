// Runs in the main process (see updateInstaller.main.ts): the updater of a copy of the app that
// can't install a version itself, such as one run from source.
import { Updater } from './updater.main.ts';

export class NoUpdater extends Updater {
  override installsItself() {
    return false;
  }

  async download(version: string) {
    throw new Error(`This copy of Floqix can't install version ${version} itself.`);
  }

  // There's never a download to stop, a version to restart into, or an install to fail.
  cancel() {}

  restart() {}

  onError() {}
}
