// Runs in the main process (see the top of main.ts): setting hosts up, for the steps that show
// it (see HostSetupSteps). Each setup goes on by itself, telling whoever started it where it
// has got to: getting the container running on the local machine (startLocal), or updating it
// (updateLocal), and waiting for what the app's command starts on a remote host, a container
// or an SSH host, and pairing with it (startRemote). There's one under way at a time, by the
// name the page gave it, until it ends, it's stopped (stop), or its page goes. appKey gives
// the app's own public key, which the command authorizes there. In an app started with
// --mock-hosts, which runs neither docker nor ssh (see MockHosts), mocks of them do.
import { app, type WebContents } from 'electron';
import type { AppKeyResult, LocalSetupState, RemoteSetupState } from '../../../../lib/bridge.ts';
import { RealLocalContainer } from '../../../../lib/local-container/real-local-container/realLocalContainer.main.ts';
import { MockHosts } from '../../../../lib/mockHosts.main.ts';
import { SshClient } from '../../../../lib/ssh-client/sshClient.main.ts';
import { LocalSetup } from './local-setup/localSetup.main.ts';
import { MockLocalContainer } from '../../../../lib/local-container/mockLocalContainer.main.ts';
import { PairingRequests } from './pairingRequests.main.ts';
import { MockRemoteHost } from './remote-setup/mockRemoteHost.main.ts';
import { RemoteHost } from './remote-setup/remoteHost.main.ts';
import { RemoteSetup } from './remote-setup/remoteSetup.main.ts';
import { SetupProblems } from './setupProblems.main.ts';
import { SetupUnderWay } from './setupUnderWay.main.ts';

export class HostSetups {
  // The app's public key, generated the first time it's asked for, or what kept it from
  // being generated.
  static async appKey(): Promise<AppKeyResult> {
    try {
      return { key: await new SshClient(app.getPath('userData')).publicKey() };
    } catch (error) {
      const { what, fix } = SetupProblems.ofKey(error);
      return { error: `${what} ${fix}` };
    }
  }

  // Gets the container running on the local machine, for page, which calls the setup name, in
  // place of any under way, telling where it has got to.
  static startLocal(name: string, page: WebContents, tell: (state: LocalSetupState) => void) {
    SetupUnderWay.start(name, new LocalSetup(HostSetups.localContainer(), tell), page);
  }

  // Updates the container on the local machine, which it recreates from the latest image, as
  // startLocal sets one up.
  static updateLocal(name: string, page: WebContents, tell: (state: LocalSetupState) => void) {
    SetupUnderWay.start(name, new LocalSetup(HostSetups.localContainer(), tell, true), page);
  }

  // Waits for the host server on a remote host, and pairs with it, for page, which calls the
  // setup name, in place of any under way, telling where it has got to. It does nothing when
  // sent, which came from the page, so that it can't be trusted, doesn't say which host: its
  // kind, address, port and pairing code each have to be one.
  static startRemote(name: string, sent: unknown, page: WebContents, tell: (state: RemoteSetupState) => void) {
    const request = PairingRequests.read(sent);
    if (!request) return;
    const host = MockHosts.ON ? new MockRemoteHost(request) : new RemoteHost(request, app.getPath('userData'));
    SetupUnderWay.start(name, new RemoteSetup(request.kind, host, tell), page);
  }

  // Stops the setup that a page calls name, if it's the one under way.
  static stop(name: string) {
    SetupUnderWay.stop(name);
  }

  // The app's container on the local machine, or a mock of it.
  private static localContainer() {
    return MockHosts.ON ? new MockLocalContainer() : new RealLocalContainer();
  }
}
