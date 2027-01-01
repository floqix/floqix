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
import { app, net } from 'electron';
import { Protocol } from '../../../../host/src/protocol/protocol.ts';
import type { LatestHostServer } from '../bridge.ts';
import { Bridge } from '../bridge/bridge.main.ts';
import { HostClients } from '../host-clients/hostClients.main.ts';
import { MockHosts } from '../mock-hosts/mockHosts.main.ts';
import { PublishedHostVersion } from './publishedHostVersion.main.ts';

export class LatestHostVersion {
  // Where the website publishes it.
  private static readonly PUBLISHED = 'https://floqix.com/host-server.json';

  // How long after the app starts it first looks, and how long between looks after that.
  private static readonly FIRST_MS = 10_000;
  private static readonly EVERY_MS = 4 * 60 * 60 * 1000;

  // The latest version found, while it has found one.
  private static latest: LatestHostServer = MockHosts.ON ? { version: MockHosts.LATEST_VERSION } : {};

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
    if (!HostClients.hasAny()) return;
    try {
      const response = await net.fetch(LatestHostVersion.PUBLISHED);
      if (!response.ok) return;
      const found = PublishedHostVersion.usable(await response.json(), Protocol.VERSION);
      const latest: LatestHostServer = found === null ? {} : { version: found };
      if (latest.version === LatestHostVersion.latest.version) return;
      LatestHostVersion.latest = latest;
      Bridge.sendToAll('hosts:latest-version', latest);
    } catch {
      // Offline, or the website didn't answer as it should: the next look tries again.
    }
  };
}
