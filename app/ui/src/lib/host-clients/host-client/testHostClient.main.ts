// For the tests of what the app does on a host: the app's client of one (see HostClient),
// which reaches the host server that the test has it reach, a mock of one (MockHostServer) or
// a real one in the test's process (TestHostServer), so no test has to make the connection
// under it, or know of it.
import type { Host } from '../../bridge.ts';
import { HostServerConnection, type ConnectCommand } from '../../hostServerConnection.main.ts';
import { HostConnection } from './host-connection/hostConnection.main.ts';
import { HostClient } from './hostClient.main.ts';
import { HostProcessNames } from './hostProcessNames.main.ts';

export class TestHostClient extends HostClient {
  // What the host can be: a container, unless a test has another, an SSH host, or the local
  // machine.
  static readonly CONTAINER: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };
  static readonly SSH_HOST: Host = { ...TestHostClient.CONTAINER, linux: { user: 'dev', port: 2201 } };
  static readonly LOCAL_MACHINE: Host = HostConnection.LOCAL_MACHINE;

  private readonly toHost: HostConnection;

  // The app's client of host, offline until it connects (see connect). Each time it does, open
  // gives what joins it to the host server there, or fails, as a host that can't be reached.
  constructor(open: () => ConnectCommand | Promise<ConnectCommand>, host = TestHostClient.CONTAINER) {
    const kind = host === HostConnection.LOCAL_MACHINE ? 'local-machine' : host.linux ? 'ssh-host' : 'container';
    const toHost = new HostConnection(host, async () => HostServerConnection.open(await open(), kind), new HostProcessNames('0123abcd'));
    super(toHost);
    this.toHost = toHost;
  }

  // Connects, and resolves once the app has reached the host.
  async connected() {
    this.connect();
    await this.toHost.untilConnected();
  }

  // The app no longer has the host, as when it's removed, or a test is done with it.
  close() {
    return this.toHost.close();
  }

  // The app quits, while it has the host.
  quit() {
    return this.toHost.quit();
  }
}
