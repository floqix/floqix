// How the app reaches a host, from what Add a host is given (see HostLine): the app's
// container on this computer (local), which it reaches through docker itself; or a host
// it reaches over SSH (ssh), as user, at the first of its addresses that answers, each on
// its port, trusting only the SSH key it has (hostKey, its type and then its key, as
// "ssh-ed25519 AAAA…").
export type HostTarget =
  | { kind: 'local' }
  | { kind: 'ssh'; user: string; addresses: { host: string; port: number }[]; hostKey: string };

// The text that says how to reach a host, read into a HostTarget: localhost (or
// 127.0.0.1, or ::1) for the app's container on this computer; or a line with the user
// to sign in as and the computer's addresses, then the SSH key of the container's SSH
// server: "claude@my-pc:2222 ssh-ed25519 AAAA…". The app writes such a line (lineOf) for
// a host it paired with, with the address and port it was given and the key the host
// proved (see HostPairing), and keeps it as the host's reach. An older host's snippet
// printed one to paste back, with the computer's name on its own network first, and the
// address the internet sees after it: "claude@my-pc:2222,203.0.113.7:2222 ssh-ed25519
// AAAA…". Each address has the port the container's SSH server is published on after a
// colon, or [fe80::1]:2222 for an IPv6 address; one without a port is on SSH's own. The
// page reads it to check it as it's given; the main process reads it again, as it can't
// trust what the page sends.
export class HostLine {
  // SSH's port.
  static readonly SSH_PORT = 22;

  // What says to reach the app's container on this computer, and what else has named it.
  static readonly THIS_COMPUTER = 'localhost';
  private static readonly LOCAL = [HostLine.THIS_COMPUTER, '127.0.0.1', '::1'];

  // The user: letters, digits, dots, dashes and underscores, as Linux, macOS and Windows
  // name their users, never a dash first, which ssh would take for an option.
  private static readonly USER = /^[A-Za-z0-9_.][A-Za-z0-9_.-]*$/;

  // An address's host: an IPv4 address or a name on the network, or an IPv6 address
  // with its zone, never a dash first.
  private static readonly HOST = /^(?!-)[A-Za-z0-9.-]+$/;
  private static readonly IPV6 = /^(?=.*:.*:)[0-9A-Fa-f:.]+(%[A-Za-z0-9._-]+)?$/;

  // An SSH key's type, and the key itself, in base64.
  private static readonly KEY_TYPE = /^(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp(256|384|521)|sk-ssh-ed25519@openssh\.com|sk-ecdsa-sha2-nistp256@openssh\.com)$/;
  private static readonly KEY = /^[A-Za-z0-9+/]+={0,3}$/;

  // What text says how to reach, or what's wrong with it.
  static read(text: string): HostTarget | { problem: string } {
    const trimmed = text.trim();
    if (!trimmed) return { problem: 'Give localhost, or paste the line the snippet printed.' };
    if (HostLine.LOCAL.includes(trimmed.toLowerCase())) return { kind: 'local' };
    const [where = '', keyType = '', key = '', ...rest] = trimmed.split(/\s+/);
    if (!keyType || !key) return { problem: 'Paste the whole line the snippet printed, with the key after the address.' };
    if (rest.length > 0 || !HostLine.KEY_TYPE.test(keyType) || !HostLine.KEY.test(key)) {
      return { problem: "That isn't a line the snippet printed. Copy it again, from the end of what it printed." };
    }
    const at = where.lastIndexOf('@');
    const user = where.slice(0, at);
    if (at < 1 || !HostLine.USER.test(user)) return { problem: 'Give the user to sign in as before the address, such as claude@203.0.113.7:2222.' };
    const addresses = [];
    for (const each of where.slice(at + 1).split(',')) {
      if (!each) continue;
      const address = HostLine.address(each);
      if (!address) return { problem: `${each} isn't an address.` };
      addresses.push(address);
    }
    if (addresses.length === 0) return { problem: 'Give the address after the user, such as claude@203.0.113.7:2222.' };
    return { kind: 'ssh', user, addresses, hostKey: `${keyType} ${key}` };
  }

  // What's wrong with text as a way to reach a host, or nothing when it's fine.
  static problemWith(text: string): string | undefined {
    const target = HostLine.read(text);
    return 'problem' in target ? target.problem : undefined;
  }

  // text as the address of a host alone, as New host takes it: a name on the network or
  // an IPv4 address, never a dash first, which ssh would take for an option, or an IPv6
  // address, bare or in brackets, which it gives bare; or null when it's none of these.
  static hostOf(text: string) {
    const trimmed = text.trim();
    const bracketed = /^\[([^\]]+)\]$/.exec(trimmed)?.[1];
    if (bracketed !== undefined) return HostLine.IPV6.test(bracketed) ? bracketed : null;
    return HostLine.HOST.test(trimmed) || HostLine.IPV6.test(trimmed) ? trimmed : null;
  }

  // text as a port, from 1 to 65535, or null when it isn't one.
  static portOf(text: string) {
    const trimmed = text.trim();
    const port = Number(trimmed);
    return /^\d+$/.test(trimmed) && port >= 1 && port <= 65535 ? port : null;
  }

  // The line that says how to reach target, as read reads it: "claude@my-pc:2222
  // ssh-ed25519 AAAA…", with an IPv6 address in brackets, before its port.
  static lineOf(target: Extract<HostTarget, { kind: 'ssh' }>) {
    const where = target.addresses.map(({ host, port }) => `${host.includes(':') ? `[${host}]` : host}:${port}`);
    return `${target.user}@${where.join(',')} ${target.hostKey}`;
  }

  // Whether two lines reach the same container: this computer's, or one on another at an
  // address and port they share, whatever key each has, as one made anew has a new key.
  static reachSame(line: string, other: string) {
    const one = HostLine.read(line);
    const two = HostLine.read(other);
    if ('problem' in one || 'problem' in two) return false;
    if (one.kind === 'local' || two.kind === 'local') return one.kind === two.kind;
    return one.addresses.some((each) => two.addresses.some((its) => its.host.toLowerCase() === each.host.toLowerCase() && its.port === each.port));
  }

  // The name of where target is, for the popup and the sidebar: this computer's
  // localhost, or a host's first address.
  static nameOf(target: HostTarget) {
    if (target.kind === 'local') return 'localhost';
    const [first] = target.addresses;
    return first ? first.host : '';
  }

  // The addresses of target, for saying where something went wrong: "192.168.1.20" or
  // "192.168.1.20 or 203.0.113.7".
  static addressesOf(target: Extract<HostTarget, { kind: 'ssh' }>) {
    return target.addresses.map((each) => each.host).join(' or ');
  }

  // A line of a known_hosts file that trusts target's key at each of its addresses, as
  // ssh writes them: the host alone on SSH's port, and [host]:port on another.
  static knownHostsLine(target: Extract<HostTarget, { kind: 'ssh' }>) {
    const hosts = target.addresses.map(({ host, port }) => (port === HostLine.SSH_PORT ? host : `[${host}]:${port}`));
    return `${hosts.join(',')} ${target.hostKey}`;
  }

  // An address, as host, host:port, [ipv6] or [ipv6]:port, or a bare IPv6 address, or
  // null when it's none of these.
  private static address(text: string): { host: string; port: number } | null {
    const bracketed = /^\[([^\]]+)\](?::(\d+))?$/.exec(text);
    if (bracketed) {
      const [, host = '', port] = bracketed;
      return HostLine.IPV6.test(host) ? HostLine.withPort(host, port) : null;
    }
    if (HostLine.IPV6.test(text)) return { host: text, port: HostLine.SSH_PORT };
    const [host = '', port, ...more] = text.split(':');
    if (more.length > 0 || !HostLine.HOST.test(host)) return null;
    return HostLine.withPort(host, port);
  }

  // host on port, given as digits, or on SSH's own when there's none, or null when the
  // port isn't one.
  private static withPort(host: string, port: string | undefined) {
    if (port === undefined) return { host, port: HostLine.SSH_PORT };
    const number = Number(port);
    return /^\d+$/.test(port) && number >= 1 && number <= 65535 ? { host, port: number } : null;
  }
}
