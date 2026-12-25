// Runs in the main process (see the top of main.ts): a mock of a remote host, in an app
// started with --mock-hosts, which reaches none and runs no ssh (see MockHosts), for Add a
// container's wait for the container there (RemoteSetup). The host is reachable, whatever
// its address, and the command runs on it after a moment, or once container-up has
// happened, when a test holds that back (see MockEvents): the container then pairs. An
// address that never answers, and a hostname that never resolves, do here what they do
// outside: 192.0.2.1 to 192.0.2.254, which RFC 5737 keeps for examples, and what ends in
// .invalid, which RFC 2606 keeps for this. Where setting a host up fails (see
// MockHosts.fails), its container is from a newer version of the app.
import { setTimeout as sleep } from 'node:timers/promises';
import type { PairingRequest } from '../../../../../../../../../lib/bridge.ts';
import { HostLine } from '../../../../../../../../../lib/hostLine.ts';
import { MockEvents } from '../../../../../../../../../lib/mockEvents.main.ts';
import { MockHosts } from '../../../../../../../../../lib/mockHosts.main.ts';
import { Ssh } from '../../../../../../../../../lib/ssh.main.ts';
import type { PortAnswer } from '../../../lib/portProbe.main.ts';
import { ContainerProblems } from './containerProblems.main.ts';
import type { RemotePairing } from './remote-setup/remoteHost.main.ts';

export class MockRemoteHost {
  // How long a look and an attempt at pairing take, and how long the command takes to run,
  // in ms.
  private static readonly LOOK_MS = 400;
  private static readonly PAIR_MS = 900;
  private static readonly COMMAND_MS = 6000;

  // The host key it pairs with.
  private static readonly KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMockedHostKeyOfAContainerPairedWithIt';

  private readonly request: PairingRequest;
  // When the app started to look for it, as Date.now() had it.
  private readonly began = Date.now();

  // A host at the address and port in request.
  constructor(request: PairingRequest) {
    this.request = request;
  }

  async look(signal: AbortSignal): Promise<PortAnswer> {
    await sleep(MockRemoteHost.LOOK_MS, undefined, { signal });
    if (this.request.address.endsWith('.invalid')) return 'unresolved';
    if (this.request.address.startsWith('192.0.2.')) return 'no-answer';
    return MockEvents.hasHappened('container-up', this.began, MockRemoteHost.COMMAND_MS) ? 'open' : 'port-closed';
  }

  async pair(signal: AbortSignal): Promise<RemotePairing> {
    await sleep(MockRemoteHost.PAIR_MS, undefined, { signal });
    const { address, port } = this.request;
    if (MockHosts.fails(address)) return { kind: 'failed', problem: ContainerProblems.newer(address) };
    const reach = HostLine.lineOf({ kind: 'ssh', user: Ssh.USER, addresses: [{ host: address, port }], hostKey: MockRemoteHost.KEY });
    MockHosts.reachedContainer(reach);
    return { kind: 'paired', reach };
  }
}
