// Runs in the main process (see the top of main.ts): the latest version of the host server,
// the same for a container and an SSH host, for the page to tell which hosts have an update
// (see HostVersions in hostVersions.ts). It answers the page through window.hosts (see
// preload.ts), and tells every window each time there's another ('hosts:latest-version').
import type { LatestHostServer } from '../bridge.ts';
import { Bridge } from '../bridge/bridge.main.ts';
import { HostServerReleasesProvider } from './host-server-releases/hostServerReleasesProvider.main.ts';

export class LatestHostVersion {
  // The latest version, while one is known that this app can use.
  private static latest: LatestHostServer = {};

  // Answers the page from the moment main.ts imports this file.
  static {
    Bridge.handle('hosts:latest-version', () => LatestHostVersion.latest);
    HostServerReleasesProvider.get().onLatest((latest) => {
      LatestHostVersion.latest = latest;
      Bridge.sendToAll('hosts:latest-version', latest);
    });
  }
}
