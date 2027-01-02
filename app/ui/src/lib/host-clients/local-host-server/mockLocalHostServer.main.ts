// Runs in the main process (see the top of main.ts): a mock of the host server on the local
// machine, in an app started with --mock-claude: Claude Code is installed there, and Claude
// signed in, as where the app is in use (see MockHostServer).
import type { ConnectCommand } from '../../hostServerConnection.main.ts';
import { MockAccount } from '../../mock-hosts/mock-host-server/mockAccount.main.ts';
import { MockHostServer } from '../../mock-hosts/mock-host-server/mockHostServer.main.ts';
import { LocalHostServer } from './localHostServer.main.ts';

export class MockLocalHostServer extends LocalHostServer {
  async start(): Promise<ConnectCommand> {
    const account = new MockAccount();
    account.signIn();
    return new MockHostServer({ account, local: true });
  }

  // It runs in the app itself, so there's nothing to wait for.
  async ended() {}
}
