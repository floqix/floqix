import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Wait } from '../../../wait.ts';

// The turn that one test's process at a time has to download Electron (see
// ElectronExecutable), among those of the tests' files, which run side by side.
export class DownloadTurn {
  // A folder in the system's temporary folder that says a test's process has the turn,
  // as only one can make it at a time.
  private static readonly FOLDER = path.join(os.tmpdir(), 'floqix-e2e-electron-download');
  // The longest Electron's download takes: a turn held longer was left behind by a test
  // that was stopped.
  private static readonly DOWNLOAD_MS = 5 * 60_000;

  // Waits until the other tests' processes are done with their turns, and takes one.
  static async take() {
    const takeIfFree = async () => DownloadTurn.takeIfFree();
    await Wait.until("another test's download of Electron", takeIfFree, { interval: 250, limit: 2 * DownloadTurn.DOWNLOAD_MS });
  }

  // Ends the turn, for another process to take.
  static end() {
    fs.rmSync(DownloadTurn.FOLDER, { recursive: true, force: true });
  }

  // Takes the turn and says whether it could, clearing a turn left behind first.
  private static takeIfFree() {
    try {
      fs.mkdirSync(DownloadTurn.FOLDER);
      return true;
    } catch {
      if (DownloadTurn.age() > DownloadTurn.DOWNLOAD_MS) DownloadTurn.end();
      return false;
    }
  }

  // How long ago the turn was taken, or 0 when no one has it.
  private static age() {
    const taken = fs.statSync(DownloadTurn.FOLDER, { throwIfNoEntry: false })?.mtimeMs;
    return taken === undefined ? 0 : Date.now() - taken;
  }
}
