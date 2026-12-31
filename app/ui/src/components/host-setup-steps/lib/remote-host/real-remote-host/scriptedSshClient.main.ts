// A mock of the app's SSH client, for the tests of ReconnectAttempt: it joins the app to what
// the test gives it, and keeps what it was last asked to log in to.
import type { ConnectCommand } from '../../../../../lib/hostServerConnection.main.ts';
import type { SshTarget } from '../../../../../lib/host-target/sshTarget.ts';
import { SshClient } from '../../../../../lib/ssh-client/sshClient.main.ts';

export class ScriptedSshClient extends SshClient {
  asked?: SshTarget;
  private readonly start: () => Promise<ConnectCommand>;

  // start starts what joins the app to the host, or rejects with what kept it from starting.
  constructor(start: () => Promise<ConnectCommand>) {
    super();
    this.start = start;
  }

  connect(target: SshTarget) {
    this.asked = target;
    return this.start();
  }
}
