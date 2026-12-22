import {
  HostLine,
  type HostTarget,
} from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/hostLine';

// A line a host's snippet printed, read (see HostLine): the user to sign in as, the
// host's addresses, each with its port, and the SSH key of the container's server.
export type SshLine = Extract<HostTarget, { kind: 'ssh' }>;

// What's wrong with one of Add a host's fields, once Add host has looked.
export type FieldProblem = { field: 'address' | 'port'; text: string };

// A line a host's snippet printed, split into the parts Add a host shows: the address and
// the port, as you've left them in its fields, and the rest of the line, as it was.
export class HostParts {
  // text read as a line a host's snippet printed, or undefined when it isn't one, such as
  // localhost or an address alone.
  static read(text: string): SshLine | undefined {
    const target = HostLine.read(text);
    return 'kind' in target && target.kind === 'ssh' ? target : undefined;
  }

  // What's wrong with the address and the port (port, as typed) that the fields hold for
  // line, or undefined when the app can reach for the host with them.
  static problemWith(line: SshLine, address: string, port: string): FieldProblem | undefined {
    if (!address) return { field: 'address', text: 'Give the address the app reaches it at.' };
    if (!HostParts.isPort(port)) return { field: 'port', text: 'Give the port as a number from 1 to 65535.' };
    const read = HostLine.read(HostParts.lineWith(line, address, Number(port)));
    return 'problem' in read ? { field: 'address', text: `${address} isn't an address.` } : undefined;
  }

  // line with address and port in place of its addresses, as Add host would keep it:
  // "claude@my-pc:2222 ssh-ed25519 AAAA…". An IPv6 address goes in brackets.
  static lineWith(line: SshLine, address: string, port: number) {
    const host = address.includes(':') ? `[${address}]` : address;
    return `${line.user}@${host}:${port} ${line.hostKey}`;
  }

  // Whether text is a port: digits, from 1 to 65535.
  private static isPort(text: string) {
    const port = Number(text);
    return /^\d+$/.test(text) && port >= 1 && port <= 65535;
  }
}
