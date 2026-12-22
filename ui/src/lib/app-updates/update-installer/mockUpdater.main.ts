// Runs in the main process (see updateInstaller.main.ts): a stand-in for electron-updater,
// for a copy of the app started with --mock-updater, as Claude's checks and the e2e tests
// start it, so that a copy run from source shows what an installed copy shows as it
// installs a version, without downloading or installing anything. Its download comes a
// tenth at a time, one every STEP_MS, or started with --mock-updater=offline, stops
// halfway, as when the connection drops. Its restart prints what it would install, rather
// than quit.
import { setTimeout } from 'node:timers/promises';
import type { Updater } from './Updater.main.ts';

export class MockUpdater implements Updater {
  // How much of a download has come after each step, in percent, how long each step
  // takes, and how much has come when a download offline stops.
  private static readonly STEPS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  private static readonly STEP_MS = 300;
  private static readonly OFFLINE_AT = 50;

  // Whether each download stops halfway.
  private readonly offline: boolean;

  // What stops the download under way, and what the last download got ready, such as
  // "Floqix 1.2.0 from https://github.com/…/download/v1.2.0", or null for nothing.
  private stop = new AbortController();
  private ready: string | null = null;

  // A stand-in whose downloads stop halfway when offline.
  constructor(offline: boolean) {
    this.offline = offline;
  }

  async download(version: string, filesUrl: string, onProgress: (percent: number) => void) {
    const stop = new AbortController();
    this.stop = stop;
    this.ready = null;
    for (const percent of MockUpdater.STEPS) {
      await setTimeout(MockUpdater.STEP_MS, undefined, { signal: stop.signal });
      if (this.offline && percent > MockUpdater.OFFLINE_AT) throw new Error(`Mocked updater, offline, so Floqix ${version} stopped halfway.`);
      onProgress(percent);
    }
    this.ready = `Floqix ${version} from ${filesUrl}`;
  }

  cancel() {
    this.stop.abort();
    this.ready = null;
  }

  restart() {
    console.log(`Mocked updater, so not restarting to install ${this.ready ?? 'nothing'}`);
  }

  // It never fails once a download is ready, as it installs nothing, so it tells no one.
  onError(_listener: (error: unknown) => void) {}
}
