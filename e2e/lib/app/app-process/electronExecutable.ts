import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { Wait } from '../wait.ts';

// Electron's executable for this system, which the electron package in ui/ names, and
// downloads the first time it's asked for when npm didn't. The tests' files run side by
// side, each in a process of its own, so they take turns asking: the first downloads it
// while the others wait, rather than each unpacking it over the others' as they start it.
export class ElectronExecutable {
  // The app's package.json, from where the electron package is found.
  private static readonly APP_PACKAGE = path.join(import.meta.dirname, '..', '..', '..', '..', 'ui', 'package.json');
  // A folder in the system's temporary folder that says a test's process has the turn,
  // as only one can make it at a time.
  private static readonly TURN = path.join(os.tmpdir(), 'floqix-e2e-electron-download');
  // The longest Electron's download takes: a turn held longer was left behind by a test
  // that was stopped.
  private static readonly DOWNLOAD_MS = 5 * 60_000;

  // The path to Electron's executable, once this process has had its turn.
  static async path() {
    await ElectronExecutable.waitForTurn();
    try {
      return ElectronExecutable.downloadedPath();
    } finally {
      ElectronExecutable.endTurn();
    }
  }

  // Waits until the other tests' processes are done with their turns, and takes one.
  private static async waitForTurn() {
    const takeTurn = async () => ElectronExecutable.takeTurn();
    await Wait.until("another test's download of Electron", takeTurn, { interval: 250, limit: 2 * ElectronExecutable.DOWNLOAD_MS });
  }

  // Takes the turn and says whether it could, clearing a turn left behind first.
  private static takeTurn() {
    try {
      fs.mkdirSync(ElectronExecutable.TURN);
      return true;
    } catch {
      if (ElectronExecutable.turnAge() > ElectronExecutable.DOWNLOAD_MS) ElectronExecutable.endTurn();
      return false;
    }
  }

  // How long ago the turn was taken, or 0 when no one has it.
  private static turnAge() {
    const taken = fs.statSync(ElectronExecutable.TURN, { throwIfNoEntry: false })?.mtimeMs;
    return taken === undefined ? 0 : Date.now() - taken;
  }

  private static endTurn() {
    fs.rmSync(ElectronExecutable.TURN, { recursive: true, force: true });
  }

  // The executable's path, as the electron package's main module is, which downloads
  // Electron first if it isn't there.
  private static downloadedPath() {
    return createRequire(ElectronExecutable.APP_PACKAGE)('electron') as string;
  }
}
