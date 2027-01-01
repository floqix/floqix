// Runs in the main process (see the top of main.ts): a mock of the app's SSH client, in an app
// started with --mock-hosts, which runs no ssh: it joins the app to a mock of the host server
// on the host it logs in to, once that host has been set up (see MockHosts).
import type { ConnectCommand } from '../hostServerConnection.main.ts';
import type { SshTarget } from '../host-target/sshTarget.ts';
import { HostLine } from '../hostLine.ts';
import { MockHosts } from '../mock-hosts/mockHosts.main.ts';
import { SshClient } from './sshClient.main.ts';
import type { UnverifiedConnection } from './unverified-connection/unverifiedConnection.main.ts';

export class MockSshClient extends SshClient {
  // A public key as long as any the app would generate, which no host takes.
  private static readonly PUBLIC_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMockedPublicKeyOfTheAppThatNoHostAuthorizes floqix-app';

  async publicKey() {
    return MockSshClient.PUBLIC_KEY;
  }

  // The mock hosts show no host key to trust.
  async trust() {}

  connect(target: SshTarget): Promise<ConnectCommand> {
    return MockHosts.command(HostLine.lineOf(target));
  }

  // It's never asked to, as a mock of a remote host pairs by itself (see MockRemoteHost).
  connectUnverified(address: string): Promise<UnverifiedConnection> {
    return Promise.reject(new Error(`ssh: connect to host ${address}: this is a mock of ssh, which pairs with no host.`));
  }
}
