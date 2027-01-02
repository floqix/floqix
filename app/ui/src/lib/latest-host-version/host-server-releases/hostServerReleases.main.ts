// Runs in the main process (see the top of main.ts): the base class of the host server's
// releases, the same for a container and an SSH host, of which the app wants only the latest
// that it can use: those that the website publishes (RealHostServerReleases), and a mock of
// them, in an app started with --mock-hosts (MockHostServerReleases).
// HostServerReleasesProvider says which of them the app goes by.
import type { LatestHostServer } from '../../bridge.ts';

export abstract class HostServerReleases {
  // Calls listener with the latest version once it's known, and then each time it's another:
  // {} when there's none that this app can use any more.
  abstract onLatest(listener: (latest: LatestHostServer) => void): void;
}
