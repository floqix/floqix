// Runs in the main process (see the top of main.ts): a stand-in for another computer, in an
// app started with --mock-hosts, which reaches none and runs no ssh (see PretendHosts), for
// Add a container's wait for the container there (RemoteSetup). The computer is on, whatever
// its address, and the command runs on it after a moment, or once container-up has
// happened, when a test holds that back (see PretendEvents): the container then pairs. An
// address that never answers any computer, or a name that no network has, does here what it
// does outside: 192.0.2.1 to 192.0.2.254, which RFC 5737 keeps for examples, and what ends in
// .invalid, which RFC 2606 keeps for this.
import { setTimeout as sleep } from 'node:timers/promises';
import type { PairingRequest } from '../../../../../../../../../lib/bridge.ts';
import { HostLine } from '../../../../../../../../../lib/hostLine.ts';
import { PretendEvents } from '../../../../../../../../../lib/pretendEvents.main.ts';
import { PretendHosts } from '../../../../../../../../../lib/pretendHosts.main.ts';
import { PairingAttempt } from './remote-setup/pairingAttempt.main.ts';
import type { PortAnswer, RemotePairing } from './remote-setup/remoteHost.main.ts';

export class PretendRemoteHost {
  // How long a look and a try at pairing take, and how long the command takes to run, in ms.
  private static readonly LOOK_MS = 400;
  private static readonly PAIR_MS = 900;
  private static readonly COMMAND_MS = 6000;

  // The key it pairs with.
  private static readonly KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIPretendKeyOfAHostPairedWithMockHosts';

  private readonly request: PairingRequest;
  // When the app started to look for it, as Date.now() had it.
  private readonly began = Date.now();

  // A computer at the address and port in request.
  constructor(request: PairingRequest) {
    this.request = request;
  }

  async look(signal: AbortSignal): Promise<PortAnswer> {
    await sleep(PretendRemoteHost.LOOK_MS, undefined, { signal });
    if (this.request.address.endsWith('.invalid')) return 'unknown-name';
    if (this.request.address.startsWith('192.0.2.')) return 'none';
    return PretendEvents.hasHappened('container-up', this.began, PretendRemoteHost.COMMAND_MS) ? 'open' : 'closed';
  }

  async pair(signal: AbortSignal): Promise<RemotePairing> {
    await sleep(PretendRemoteHost.PAIR_MS, undefined, { signal });
    const { address, port } = this.request;
    const reach = HostLine.lineOf({ kind: 'ssh', user: PairingAttempt.USER, addresses: [{ host: address, port }], hostKey: PretendRemoteHost.KEY });
    await PretendHosts.reached(reach);
    return { kind: 'paired', reach };
  }
}
