// Runs in the main process (see the top of main.ts): the host server's releases, of which the
// website publishes the latest with each image of the container (see PublishedHostVersion). It
// looks ten seconds after the app starts, so as not to slow the start, and every four hours
// after, as the app looks for its own updates (see AppUpdates), but only while the app has a
// container or a host, so an app without one asks nothing. When a look fails, such as while
// offline, the latest is still what it found before, and the next one tries again; a version
// that this app can't use, as it speaks another protocol, is none, so the page offers no update
// until the app is updated too.
import { app, net } from 'electron';
import { Protocol } from '../../../../../../host/src/protocol/protocol.ts';
import type { LatestHostServer } from '../../../bridge.ts';
import { HostClients } from '../../../host-clients/hostClients.main.ts';
import { HostServerReleases } from '../hostServerReleases.main.ts';
import { PublishedHostVersion } from './publishedHostVersion.main.ts';

export class RealHostServerReleases extends HostServerReleases {
  // Where the website publishes it.
  private static readonly PUBLISHED = 'https://floqix.com/host-server.json';

  // How long after the app starts it first looks, and how long between looks after that.
  private static readonly FIRST_MS = 10_000;
  private static readonly EVERY_MS = 4 * 60 * 60 * 1000;

  // The latest version found, while it has found one.
  private latest: LatestHostServer = {};

  // It starts looking once the app is ready, as net.fetch needs it to be.
  onLatest(listener: (latest: LatestHostServer) => void) {
    const look = () => void this.look(listener);
    void app.whenReady().then(() => {
      setTimeout(look, RealHostServerReleases.FIRST_MS);
      setInterval(look, RealHostServerReleases.EVERY_MS);
    });
  }

  // Looks for the latest version, while the app has a host, and calls listener with it when
  // it's another than before.
  private async look(listener: (latest: LatestHostServer) => void) {
    if (!HostClients.hasAny()) return;
    try {
      const response = await net.fetch(RealHostServerReleases.PUBLISHED);
      if (!response.ok) return;
      const found = PublishedHostVersion.usable(await response.json(), Protocol.VERSION);
      const latest: LatestHostServer = found === null ? {} : { version: found };
      if (latest.version === this.latest.version) return;
      this.latest = latest;
      listener(latest);
    } catch {
      // Offline, or the website didn't answer as it should: the next look tries again.
    }
  }
}
