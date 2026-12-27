// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: reading the host to set up, as the page sends it for Add a container, Add a host
// and Reconnect, which can't be trusted.
import type { PairingRequest } from '../../../../lib/bridge.ts';
import { HostLine } from '../../../../lib/hostLine.ts';
import { PairingCode } from '../../../../lib/pairingCode.ts';

export class PairingRequests {
  // value as a pairing request: a kind of host, an address the app takes, a port, a pairing
  // code, and the line that reached the host until now, if there's one, which HostLine reads;
  // or nothing when it isn't one.
  static read(value: unknown) {
    if (!value || typeof value !== 'object' || !('kind' in value) || !('address' in value) || !('port' in value) || !('code' in value)) return undefined;
    const { kind, address, port, code } = value;
    if (kind !== 'container' && kind !== 'ssh-host') return undefined;
    if (typeof address !== 'string' || typeof port !== 'number' || typeof code !== 'string') return undefined;
    const host = HostLine.hostOf(address);
    if (!host || HostLine.portOf(String(port)) !== port || !PairingCode.isCode(code)) return undefined;
    const reach = 'reach' in value && typeof value.reach === 'string' ? value.reach : undefined;
    const request: PairingRequest = { kind, address: host, port, code, ...(reach !== undefined && { reach }) };
    return request;
  }
}
