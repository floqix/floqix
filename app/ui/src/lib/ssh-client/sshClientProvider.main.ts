// Runs in the main process (see the top of main.ts): says which SSH client the app uses: the
// real one, or in an app started with --mock-hosts, whose hosts are mocks, a mock of it.
import { app } from 'electron';
import { AppFlags } from '../app-flags/appFlags.main.ts';
import { MockSshClient } from './mockSshClient.main.ts';
import { RealSshClient } from './real-ssh-client/realSshClient.main.ts';
import type { SshClient } from './sshClient.main.ts';

export class SshClientProvider {
  // The app's SSH client, which keeps its keys in the app's data folder.
  static get(): SshClient {
    const folder = app.getPath('userData');
    return AppFlags.MOCK_HOSTS.isGiven() ? new MockSshClient(folder) : new RealSshClient(folder);
  }
}
