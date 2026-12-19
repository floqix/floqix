// Runs in the main process (see the top of main.ts): looks on GitHub for a newer version
// of the app than the one running, which the update banner (UpdateBanner.tsx beside this
// file) offers through window.updates (see preload.ts). It looks at the repository's
// latest release, which GitHub never makes a draft or a pre-release, ten seconds after
// the app starts, so as not to slow the start, and every four hours after, without
// signing in: GitHub takes 60 such requests an hour from each address. When a look fails,
// such as while offline, the next one tries again.
//
// Only an installed copy of the app looks (app.isPackaged). A copy run from source runs
// package.json's version, which no release has, and is updated with git instead, and the
// e2e tests' screenshots must not show the banner. Started with --check-updates, a copy
// run from source looks too, to try the banner: running package.json's 0.1.0, it finds
// the latest release newer.
import { app, BrowserWindow, net } from 'electron';
import type { AppUpdate } from '../../lib/bridge.ts';
import { Bridge } from '../../lib/bridge.main.ts';
import { ReleaseCheck } from './lib/releaseCheck.main.ts';

export class UpdateBanner {
  // The repository's latest release, through GitHub's REST API.
  private static readonly LATEST = 'https://api.github.com/repos/floqix/floqix/releases/latest';

  // How long after the app starts it first looks, and how long between looks after that.
  private static readonly FIRST_MS = 10_000;
  private static readonly EVERY_MS = 4 * 60 * 60 * 1000;

  // The newer version found so far, or null while there's none.
  private static found: AppUpdate | null = null;

  // Answers the page from the moment main.ts imports this file, and starts looking once
  // the app is ready, as net.fetch needs it to be.
  static {
    Bridge.handle('updates:latest', () => UpdateBanner.found);
    if (app.isPackaged || app.commandLine.hasSwitch('check-updates')) {
      app.whenReady().then(() => {
        setTimeout(UpdateBanner.look, UpdateBanner.FIRST_MS);
        setInterval(UpdateBanner.look, UpdateBanner.EVERY_MS);
      });
    }
  }

  // Looks once, and tells every window when it finds a newer version than it had found.
  // net.fetch goes through Chromium's network stack, so it follows the system's proxy
  // settings.
  private static async look() {
    try {
      const response = await net.fetch(UpdateBanner.LATEST, {
        headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
      });
      if (!response.ok) return;
      const update = ReleaseCheck.newer(await response.json(), app.getVersion());
      if (!update || update.version === UpdateBanner.found?.version) return;
      UpdateBanner.found = update;
      for (const win of BrowserWindow.getAllWindows()) Bridge.send(win.webContents, 'updates:found', update);
    } catch {
      // Offline, or GitHub didn't answer as it should: the next look tries again.
    }
  }
}
