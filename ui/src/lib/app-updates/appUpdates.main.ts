// Runs in the main process (see the top of main.ts): looks on GitHub for a version of
// the app other than the one running, which appUpdates.ts beside this file gives the page
// through window.updates (see preload.ts), for the update banner (UpdateBanner) and
// Settings' Updates tab (UpdatesTab). It looks at the repository's latest release, which
// GitHub never makes a draft or a pre-release, ten seconds after the app starts, so as
// not to slow the start, and every four hours after, and whenever the page asks
// (check), without signing in: GitHub takes 60 such requests an hour from each address.
// When a look fails, such as while offline, the next one tries again. Each look also
// asks for the repository's releases, for the recent ones the Updates tab lists, to go
// back to an earlier version (see RecentReleases), and keeps the ones it had when only
// that fails.
//
// Only an installed copy of the app looks by itself (app.isPackaged). A copy run from
// source runs package.json's version, which no release has, and is updated with git
// instead, and the e2e tests' screenshots must not show the banner. Started with
// --check-updates, a copy run from source looks by itself too, to try the banner: running
// package.json's 0.1.0, it finds the latest release newer. Either looks when asked.
// Started with --app-version=<version>, such as 1.3.0, it takes itself to run that
// version, to try going back from it to an earlier one, as no release is older than 0.1.0.
import { app, BrowserWindow, net } from 'electron';
import type { AppRelease, AppUpdate, UpdateStatus } from '../bridge.ts';
import { Bridge } from '../bridge/bridge.main.ts';
import { RecentReleases } from './recentReleases.main.ts';
import { ReleaseCheck } from './releaseCheck.main.ts';

export class AppUpdates {
  // The repository's latest release, and its releases, newest first, as many as GitHub
  // gives in one answer, through GitHub's REST API.
  private static readonly LATEST = 'https://api.github.com/repos/floqix/floqix/releases/latest';
  private static readonly RELEASES = 'https://api.github.com/repos/floqix/floqix/releases?per_page=30';

  // How long after the app starts it first looks by itself, and how long between looks
  // after that.
  private static readonly FIRST_MS = 10_000;
  private static readonly EVERY_MS = 4 * 60 * 60 * 1000;

  // Whether it looks by itself (see above).
  private static readonly AUTOMATIC = app.isPackaged || app.commandLine.hasSwitch('check-updates');

  // The version the app runs: package.json's, or the one it was started with (see above).
  private static readonly RUNNING = app.commandLine.getSwitchValue('app-version') || app.getVersion();

  // The latest version found so far when it isn't the one running, the recent releases
  // to list, when it last looked and heard back, and whether its last look failed.
  private static found: AppUpdate | null = null;
  private static releases: AppRelease[] = [];
  private static checkedAt: number | null = null;
  private static failed = false;

  // The look under way, which a second ask waits for rather than looking again.
  private static looking: Promise<void> | null = null;

  // Answers the page from the moment main.ts imports this file, and starts looking once
  // the app is ready, as net.fetch needs it to be.
  static {
    Bridge.handle('updates:status', () => AppUpdates.status());
    Bridge.handle('updates:check', async () => {
      await AppUpdates.look();
      return AppUpdates.status();
    });
    if (AppUpdates.AUTOMATIC) {
      app.whenReady().then(() => {
        setTimeout(AppUpdates.look, AppUpdates.FIRST_MS);
        setInterval(AppUpdates.look, AppUpdates.EVERY_MS);
      });
    }
  }

  // What the app knows about its updates now.
  private static status(): UpdateStatus {
    return {
      runningVersion: AppUpdates.RUNNING,
      found: AppUpdates.found,
      releases: AppUpdates.releases,
      checkedAt: AppUpdates.checkedAt,
      failed: AppUpdates.failed,
      automatic: AppUpdates.AUTOMATIC,
    };
  }

  // Looks once, or waits for the look under way, and tells every window what it knows
  // once it has heard back or failed.
  private static look(): Promise<void> {
    AppUpdates.looking ??= AppUpdates.fetchLatest().finally(() => {
      AppUpdates.looking = null;
      const status = AppUpdates.status();
      for (const win of BrowserWindow.getAllWindows()) Bridge.send(win.webContents, 'updates:status', status);
    });
    return AppUpdates.looking;
  }

  // Asks GitHub for the latest release, and keeps it when it isn't the version running,
  // whether newer or older (see ReleaseCheck), and for the repository's releases, keeping
  // the recent ones (see RecentReleases).
  private static async fetchLatest() {
    try {
      const [latest, releases] = await Promise.all([AppUpdates.fetchJson(AppUpdates.LATEST), AppUpdates.fetchReleases()]);
      AppUpdates.found = ReleaseCheck.offeredUpdate(latest, AppUpdates.RUNNING);
      const latestVersion = ReleaseCheck.release(latest)?.version;
      if (releases !== undefined && latestVersion) AppUpdates.releases = RecentReleases.pick(releases, latestVersion, Date.now());
      AppUpdates.checkedAt = Date.now();
      AppUpdates.failed = false;
    } catch {
      // Offline, or GitHub didn't answer as it should: the next look tries again.
      AppUpdates.failed = true;
    }
  }

  // The repository's releases as GitHub lists them, or undefined when GitHub doesn't
  // answer as it should, so the look still finds the latest release.
  private static async fetchReleases(): Promise<unknown> {
    try {
      return await AppUpdates.fetchJson(AppUpdates.RELEASES);
    } catch {
      return undefined;
    }
  }

  // GitHub's answer at url, as JSON, or an error when it doesn't answer as it should.
  // net.fetch goes through Chromium's network stack, so it follows the system's proxy
  // settings.
  private static async fetchJson(url: string): Promise<unknown> {
    const response = await net.fetch(url, {
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    });
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    return response.json();
  }
}
