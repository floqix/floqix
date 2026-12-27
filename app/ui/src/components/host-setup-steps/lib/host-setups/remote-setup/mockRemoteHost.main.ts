// Runs in the main process (see the top of main.ts): a mock of a remote host, in an app
// started with --mock-hosts, which reaches none and runs no ssh (see MockHosts), for Add a
// container's, Add a host's and Reconnect's wait for the host server there (RemoteSetup). The
// host is reachable, whatever its address, and the command runs on it after a moment, or once
// command-ran has happened, when a test holds that back (see MockEvents): the host server then
// pairs. One set up since the app started still knows the app where it was, so there it takes
// no command. An address that never answers, and a hostname that never resolves, do here what they
// do outside: 192.0.2.1 to 192.0.2.254, which RFC 5737 keeps for examples, and what ends in
// .invalid, which RFC 2606 keeps for this. Where setting a host up fails (see
// MockHosts.fails), its host server is from a newer version of the app. One whose hostname has
// the name of one of the UNPAIRED in it, such as lab-port-in-use, never pairs, for that reason.
import { setTimeout as sleep } from 'node:timers/promises';
import type { PairingRequest } from '../../../../../lib/bridge.ts';
import { HostLine } from '../../../../../lib/hostLine.ts';
import { MockEvents } from '../../../../../lib/mockEvents.main.ts';
import { MockHosts } from '../../../../../lib/mockHosts.main.ts';
import { Ssh } from '../../../../../lib/ssh/ssh.main.ts';
import type { PortAnswer } from './portProbe.main.ts';
import { SetupProblems } from '../setupProblems.main.ts';
import type { RemotePairing, RemoteReconnection } from './remoteHost.main.ts';

export class MockRemoteHost {
  // How long a look and an attempt at pairing take, and how long the command takes to run,
  // in ms.
  private static readonly LOOK_MS = 400;
  private static readonly PAIR_MS = 900;
  private static readonly COMMAND_MS = 6000;

  // The host key it pairs with, and the user Claude runs as there.
  private static readonly KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMockedHostKeyOfAContainerPairedWithIt';
  private static readonly USER = 'me';

  // The hosts that never pair, by the name that each has in its hostname, with what an attempt
  // comes to: one where another SSH server has the port, which refuses the app's key, and one
  // where the command ran too long ago.
  private static readonly UNPAIRED: Record<string, RemotePairing> = {
    'port-in-use': { kind: 'refused' },
    'code-expired': { kind: 'code-expired' },
  };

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
    if (this.knownLine() !== undefined) return 'open';
    return MockEvents.hasHappened('command-ran', this.began, MockRemoteHost.COMMAND_MS) ? 'open' : 'port-closed';
  }

  async reconnect(signal: AbortSignal): Promise<RemoteReconnection> {
    const reach = this.knownLine();
    if (reach === undefined) return { kind: 'unknown' };
    await sleep(MockRemoteHost.PAIR_MS, undefined, { signal });
    return { kind: 'paired', reach };
  }

  async pair(signal: AbortSignal): Promise<RemotePairing> {
    await sleep(MockRemoteHost.PAIR_MS, undefined, { signal });
    const { kind, address, port } = this.request;
    if (MockHosts.fails(address)) return { kind: 'failed', problem: SetupProblems.newer(kind, address) };
    const unpaired = Object.keys(MockRemoteHost.UNPAIRED).find((name) => address.includes(name));
    if (unpaired !== undefined) return MockRemoteHost.UNPAIRED[unpaired];
    const reach = HostLine.lineOf({ kind: 'ssh', user: Ssh.USER, addresses: [{ host: address, port }], hostKey: MockRemoteHost.KEY });
    MockHosts.reached(reach);
    return { kind: 'paired', reach, user: MockRemoteHost.USER };
  }

  // The line that reached the host until now, when it still answers there.
  private knownLine() {
    const { address, port, reach } = this.request;
    return reach !== undefined && MockHosts.has(reach) && HostLine.isAt(reach, address, port) ? reach : undefined;
  }
}
