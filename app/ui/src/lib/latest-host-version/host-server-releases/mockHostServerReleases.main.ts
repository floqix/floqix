// Runs in the main process (see the top of main.ts): a mock of the host server's releases, in
// an app started with --mock-hosts, which looks nowhere: the latest is known from the start, as
// the one that the mock hosts have once they're updated (see MockHosts.LATEST_VERSION).
import type { LatestHostServer } from '../../bridge.ts';
import { MockHosts } from '../../mock-hosts/mockHosts.main.ts';
import { HostServerReleases } from './hostServerReleases.main.ts';

export class MockHostServerReleases extends HostServerReleases {
  onLatest(listener: (latest: LatestHostServer) => void) {
    listener({ version: MockHosts.LATEST_VERSION });
  }
}
