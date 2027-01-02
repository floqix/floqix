// A mock of the app's SSH client, for the tests of ReconnectAttempt: it joins the app to what
// the test gives it, and keeps what it was last asked to log in to. That's all it does, as
// reconnecting takes no more.
import type { ConnectCommand } from '../hostServerConnection.main.ts';
import type { SshTarget } from '../host-target/sshTarget.ts';
import { SshClient } from './sshClient.main.ts';
import type { UnverifiedConnection } from './unverified-connection/unverifiedConnection.main.ts';

export class ScriptedSshClient extends SshClient {
  asked?: SshTarget;
  private readonly start: () => Promise<ConnectCommand>;

  // start starts what joins the app to the host, or rejects with what kept it from starting. It
  // has no folder, as it keeps nothing.
  constructor(start: () => Promise<ConnectCommand>) {
    super('');
    this.start = start;
  }

  connect(target: SshTarget) {
    this.asked = target;
    return this.start();
  }

  publicKey(): Promise<string> {
    return Promise.reject(new Error('The test gives no public key.'));
  }

  trust(): Promise<void> {
    return Promise.reject(new Error('The test gives nowhere to keep a host key.'));
  }

  connectUnverified(): Promise<UnverifiedConnection> {
    return Promise.reject(new Error('The test gives no unverified connection.'));
  }
}
