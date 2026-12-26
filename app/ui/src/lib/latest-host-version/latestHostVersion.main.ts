// Runs in the main process (see the top of main.ts): the latest version of the host server,
// the same for a container and an SSH host, which the website publishes with each image of
// the container (see PublishedHostVersion), for the page to tell which hosts have an update
// (see HostVersions in hostVersions.ts). It looks ten seconds after the app starts, so as not
// to slow the start, and every four hours after, as the app looks for its own updates (see
// AppUpdates), but only while the app has a container or a host, so an app without one asks
// nothing. When a look fails, such as while offline, it keeps what it found before, and the
// next one tries again; a version that this app can't use, as it speaks another protocol, is
// none, so the page offers no update until the app is updated too.
//
// In an app started with --mock-hosts, it looks nowhere: the latest is the mock hosts' (see
// MockHosts.LATEST_VERSION).
import { app, BrowserWindow, net } from 'electron';
import { Bridge } from '../bridge/bridge.main.ts';
import { HostConnections } from '../host-connections/hostConnections.main.ts';
import { HostServerConnection } from '../hostServerConnection.main.ts';
import { MockHosts } from '../mockHosts.main.ts';
import { PublishedHostVersion } from './publishedHostVersion.main.ts';

export class LatestHostVersion {
  // Where the website publishes it.
  private static readonly PUBLISHED = 'https://floqix.com/host-server.json';

  // How long after the app starts it first looks, and how long between looks after that.
  private static readonly FIRST_MS = 10_000;
  private static readonly EVERY_MS = 4 * 60 * 60 * 1000;

  // The latest version found, while it has found one.
  private static latest: string | null = MockHosts.ON ? MockHosts.LATEST_VERSION : null;

  // Answers the page from the moment main.ts imports this file, and starts looking once the
  // app is ready, as net.fetch needs it to be.
  static {
    Bridge.handle('hosts:latest-version', () => LatestHostVersion.latest);
    if (!MockHosts.ON) {
      app.whenReady().then(() => {
        setTimeout(LatestHostVersion.look, LatestHostVersion.FIRST_MS);
        setInterval(LatestHostVersion.look, LatestHostVersion.EVERY_MS);
      });
    }
  }

  // Looks for the latest version, while the app has a host, and tells every window when
  // it's another than before.
  private static readonly look = async () => {
    if (!HostConnections.hasAny()) return;
    try {
      const response = await net.fetch(LatestHostVersion.PUBLISHED);
      if (!response.ok) return;
      const found = PublishedHostVersion.usable(await response.json(), HostServerConnection.PROTOCOL_VERSION);
      if (found === LatestHostVersion.latest) return;
      LatestHostVersion.latest = found;
      for (const win of BrowserWindow.getAllWindows()) Bridge.send(win.webContents, 'hosts:latest-version', found);
    } catch {
      // Offline, or the website didn't answer as it should: the next look tries again.
    }
  };
}
