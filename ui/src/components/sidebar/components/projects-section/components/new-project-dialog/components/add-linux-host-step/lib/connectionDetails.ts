import type { LinuxHost } from './interfaces/LinuxHost.ts';

// Which of Add a host's fields is wrong, and why, once Connect has looked.
export type ConnectionProblem = { field: 'address' | 'user' | 'port'; text: string };

// What Add a host's form was given, checked before Connect: the Linux host it names, or
// the first field that's wrong, and why, in the words Add a container uses for its own.
export class ConnectionDetails {
  // A name or an IP address: letters, digits, dots, hyphens, underscores and colons,
  // starting with a letter or a digit, so nothing in it reads as an option to ssh.
  private static readonly ADDRESS = /^[A-Za-z0-9][A-Za-z0-9.:_-]*$/;

  // A Linux user name, as useradd takes one by default: a letter or an underscore, then
  // letters, digits, underscores and hyphens, and maybe a $ at the end.
  private static readonly USER = /^[A-Za-z_][A-Za-z0-9_-]*\$?$/;

  // The host the fields name, or what's wrong with them: address, user and port as typed.
  static check(address: string, user: string, port: string): { host: LinuxHost } | { problem: ConnectionProblem } {
    const typedAddress = address.trim();
    const typedUser = user.trim();
    const portNumber = /^\d{1,5}$/.test(port.trim()) ? Number(port.trim()) : NaN;
    if (!typedAddress) return { problem: { field: 'address', text: 'Give the address this computer reaches it at.' } };
    if (!ConnectionDetails.ADDRESS.test(typedAddress)) return { problem: { field: 'address', text: `${typedAddress} isn't an address.` } };
    if (!typedUser) return { problem: { field: 'user', text: 'Give the user Claude runs as there.' } };
    if (!ConnectionDetails.USER.test(typedUser)) return { problem: { field: 'user', text: `${typedUser} isn't a user name.` } };
    if (!(portNumber >= 1 && portNumber <= 65535)) return { problem: { field: 'port', text: 'Give the port as a number from 1 to 65535.' } };
    return { host: { address: typedAddress, user: typedUser, port: portNumber } };
  }
}
