// Runs in the main process (see the top of main.ts): says which remote host the app sets up:
// the one at the address you gave, or in an app started with --mock-hosts, a mock of it.
import { AppFlags } from '../../../../lib/app-flags/appFlags.main.ts';
import type { PairingRequest } from '../../../../lib/bridge.ts';
import { MockRemoteHost } from './mockRemoteHost.main.ts';
import { RealRemoteHost } from './real-remote-host/realRemoteHost.main.ts';
import type { RemoteHost } from './remoteHost.main.ts';

export class RemoteHostProvider {
  // The remote host that request names.
  static get(request: PairingRequest): RemoteHost {
    return AppFlags.MOCK_HOSTS.isGiven() ? new MockRemoteHost(request) : new RealRemoteHost(request);
  }
}
