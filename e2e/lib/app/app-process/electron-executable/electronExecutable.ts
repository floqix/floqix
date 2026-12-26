import { createRequire } from 'node:module';
import path from 'node:path';
import { DownloadTurn } from './downloadTurn.ts';

// Electron's executable for this system, which the electron package in app/ui/ names, and
// downloads the first time it's asked for when npm didn't. The tests' files run side by
// side, each in a process of its own, so they take turns asking: the first downloads it
// while the others wait, rather than each unpacking it over the others' as they start it.
export class ElectronExecutable {
  // The app's package.json, from where the electron package is found.
  private static readonly APP_PACKAGE = path.join(import.meta.dirname, '..', '..', '..', '..', '..', 'app', 'ui', 'package.json');

  // The path to Electron's executable, once this process has had its turn.
  static async path() {
    await DownloadTurn.take();
    try {
      return ElectronExecutable.downloadedPath();
    } finally {
      DownloadTurn.end();
    }
  }

  // The executable's path, as the electron package's main module is, which downloads
  // Electron first if it isn't there.
  private static downloadedPath() {
    return createRequire(ElectronExecutable.APP_PACKAGE)('electron') as string;
  }
}
