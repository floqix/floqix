import { HostLine } from '../../../../../../../../../lib/hostLine.ts';
import type { LinuxHost } from './interfaces/LinuxHost.ts';

// Which of Add a host's fields is wrong, and why, once you've stopped typing.
export type ConnectionProblem = { field: 'address' | 'port'; text: string };

// What Add a host's fields were given, checked before the app connects: the Linux host they name, or
// the first field that's wrong, and why.
export class ConnectionDetails {
  // The host the fields name, or what's wrong with them: address and port as typed.
  static check(address: string, port: string): { host: LinuxHost } | { problem: ConnectionProblem } {
    const typed = address.trim();
    if (!typed) return { problem: { field: 'address', text: "Enter the host's hostname or IP address." } };
    const host = HostLine.hostOf(typed);
    if (host === null) return { problem: { field: 'address', text: `${typed} isn't a hostname or an IP address.` } };
    const portNumber = HostLine.portOf(port);
    if (portNumber === null) return { problem: { field: 'port', text: 'Enter a port number from 1 to 65535.' } };
    return { host: { address: host, port: portNumber } };
  }
}
