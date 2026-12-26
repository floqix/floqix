// How the app reaches a host, from the line that says it (see HostLine): the app's
// container on the local machine (local), which it reaches through docker itself; or a host
// it reaches over SSH (ssh), as user, at the first of its addresses that answers, each on
// its port, trusting only its host key (hostKey, its type and then its key, as "ssh-ed25519
// AAAA…").
export type HostTarget =
  | { kind: 'local' }
  | { kind: 'ssh'; user: string; addresses: { host: string; port: number }[]; hostKey: string };

// The text that says how to reach a host, which the app keeps as the host's reach, read
// into a HostTarget: localhost (or 127.0.0.1, or ::1) for the app's container on the local
// machine; or a line with the user to log in as and the host's addresses, then the host key
// of the app's SSH server there: "floqix@my-pc:2222 ssh-ed25519 AAAA…". The app writes such
// a line (lineOf) for a container or an SSH host it paired with, with the address and port it
// was given and the host key it proved (see RemoteHost). An older version of the app had
// you paste one that the container printed, with the host's hostname first, and its public
// IP address after it: "claude@my-pc:2222,203.0.113.7:2222 ssh-ed25519 AAAA…". Each address
// has the port of that SSH server after a colon, or [fe80::1]:2222
// for an IPv6 address; one without a port is on SSH's own. The main process reads the line
// again when it reaches the host, as it can't trust what the page sends.
export class HostLine {
  // SSH's port.
  static readonly SSH_PORT = 22;

  // The port that the app's own SSH server listens on, in a container and on an SSH host,
  // unless you give another, which a firewall must allow inbound connections on (see
  // app/host/src/command-handlers/ssh.ts).
  static readonly DEFAULT_PORT = 2222;

  // What says to reach the app's container on the local machine, and what else has named
  // it.
  static readonly LOCAL_MACHINE = 'localhost';
  private static readonly LOCAL = [HostLine.LOCAL_MACHINE, '127.0.0.1', '::1'];

  // The user: letters, digits, dots, dashes and underscores, as Linux, macOS and Windows
  // name their users, never a dash first, which ssh would take for an option.
  private static readonly USER = /^[A-Za-z0-9_.][A-Za-z0-9_.-]*$/;

  // An address's host: a hostname or an IPv4 address, or an IPv6 address with its zone,
  // never a dash first.
  private static readonly HOST = /^(?!-)[A-Za-z0-9.-]+$/;
  private static readonly IPV6 = /^(?=.*:.*:)[0-9A-Fa-f:.]+(%[A-Za-z0-9._-]+)?$/;

  // An SSH key's type, and the key itself, in base64.
  private static readonly KEY_TYPE = /^(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp(256|384|521)|sk-ssh-ed25519@openssh\.com|sk-ecdsa-sha2-nistp256@openssh\.com)$/;
  private static readonly KEY = /^[A-Za-z0-9+/]+={0,3}$/;

  // What text says how to reach, or what's wrong with it.
  static read(text: string): HostTarget | { problem: string } {
    const trimmed = text.trim();
    if (HostLine.isLocalMachine(trimmed)) return { kind: 'local' };
    const [where = '', keyType = '', key = '', ...rest] = trimmed.split(/\s+/);
    if (rest.length > 0 || !HostLine.KEY_TYPE.test(keyType) || !HostLine.KEY.test(key)) return { problem: "It doesn't have an SSH key after the address." };
    const at = where.lastIndexOf('@');
    const user = where.slice(0, at);
    if (at < 1 || !HostLine.USER.test(user)) return { problem: "It doesn't have a user to log in as before the address." };
    const addresses = [];
    for (const each of where.slice(at + 1).split(',')) {
      if (!each) continue;
      const address = HostLine.address(each);
      if (!address) return { problem: `${each} isn't an address.` };
      addresses.push(address);
    }
    if (addresses.length === 0) return { problem: "It doesn't have an address after the user." };
    return { kind: 'ssh', user, addresses, hostKey: `${keyType} ${key}` };
  }

  // text as the address of a host alone, as Add a container takes it: a hostname or an IPv4
  // address, never a dash first, which ssh would take for an option, or an IPv6 address,
  // bare or in brackets, which it gives bare; or null when it's none of these.
  static hostOf(text: string) {
    const trimmed = text.trim();
    const bracketed = /^\[([^\]]+)\]$/.exec(trimmed)?.[1];
    if (bracketed !== undefined) return HostLine.IPV6.test(bracketed) ? bracketed : null;
    return HostLine.HOST.test(trimmed) || HostLine.IPV6.test(trimmed) ? trimmed : null;
  }

  // Whether text, as the address of a host alone, is the local machine's own: localhost,
  // 127.0.0.1 or ::1.
  static isLocalMachine(text: string) {
    return HostLine.LOCAL.includes(HostLine.hostOf(text)?.toLowerCase() ?? '');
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

  // Whether two lines reach the same container: the local machine's, or one on a remote
  // host at an address and port they share, whatever host key each has, as a new container
  // has a new one.
  static reachSame(line: string, other: string) {
    const one = HostLine.read(line);
    const two = HostLine.read(other);
    if ('problem' in one || 'problem' in two) return false;
    if (one.kind === 'local' || two.kind === 'local') return one.kind === two.kind;
    return one.addresses.some((each) => two.addresses.some((its) => its.host.toLowerCase() === each.host.toLowerCase() && its.port === each.port));
  }

  // Whether line reaches its host at address, on port: for the container on the local
  // machine, which the app reaches through Docker, at any of that machine's own addresses,
  // on the usual port.
  static isAt(line: string, address: string, port: number) {
    const target = HostLine.read(line);
    if ('problem' in target) return false;
    if (target.kind === 'local') return HostLine.isLocalMachine(address) && port === HostLine.DEFAULT_PORT;
    return target.addresses.some((each) => each.host.toLowerCase() === address.toLowerCase() && each.port === port);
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
