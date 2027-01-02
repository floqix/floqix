// Runs in the main process (see the top of main.ts): says which releases of the host server the
// app goes by: those that the website publishes, or in an app started with --mock-hosts, whose
// hosts are mocks, a mock of them.
import { AppFlags } from '../../app-flags/appFlags.main.ts';
import type { HostServerReleases } from './hostServerReleases.main.ts';
import { MockHostServerReleases } from './mockHostServerReleases.main.ts';
import { RealHostServerReleases } from './real-host-server-releases/realHostServerReleases.main.ts';

export class HostServerReleasesProvider {
  // The host server's releases.
  static get(): HostServerReleases {
    return AppFlags.MOCK_HOSTS.isGiven() ? new MockHostServerReleases() : new RealHostServerReleases();
  }
}
