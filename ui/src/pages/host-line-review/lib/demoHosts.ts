// Where a demo's host is, as your laptop reaches it: a PC on your own network; a server
// in a cloud, such as on AWS; or your PC at home while you're out, behind your router,
// which forwards a port of its own to it.
export type HostPlace = 'network' | 'cloud' | 'router';

// Which of the host's addresses its snippet prints in the line: its name, the address the
// internet sees it at, or both, the name first, as it does now.
export type PrintedAddresses = 'name' | 'internet' | 'both';

// What an address in the line is to the host: its name on its own network, or the
// address the internet sees it at.
export type AddressKind = 'name' | 'internet';

// What went wrong reaching a host, and what to do about it, as the app says it.
export type DemoProblem = { what: string; fix: string };

// A pretend host: its name, the address the internet sees it at, what the demo says of
// where it is, and the addresses your laptop reaches its container's SSH server at, each
// with the port it's open on there.
type PretendHost = { name: string; internet: string; about: string; reaches: Map<string, number> };

// The pretend hosts of the review's demos, one in each place, and what the app would find
// reaching for them from your laptop, which the demos show in place of a real check. Their
// names, addresses and key are made up, the addresses from the ranges set aside for
// examples, so none is anyone's.
export class DemoHosts {
  // The user the line signs in as, the port the snippet publishes the container's SSH
  // server on, and the server's key.
  static readonly USER = 'claude';
  static readonly PORT = 2222;
  static readonly KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIM2xW8b5Tq0rVd4kP9fLs7NcE3hYgJ6uA1oZt8RvKw0e';

  // The port your router forwards to the PC's 2222, for while you're out.
  private static readonly FORWARDED_PORT = 22222;

  private static readonly HOSTS: Record<HostPlace, PretendHost> = {
    network: {
      name: 'my-pc',
      internet: '203.0.113.7',
      about: 'A PC at home, my-pc, with your laptop on the same network.',
      reaches: new Map([
        ['my-pc', DemoHosts.PORT],
        ['192.168.1.20', DemoHosts.PORT],
      ]),
    },
    cloud: {
      name: 'ip-172-31-5-10',
      internet: '198.51.100.24',
      about: 'A server on AWS, whose security group lets port 2222 in. Its name, ip-172-31-5-10, is known only inside AWS.',
      reaches: new Map([['198.51.100.24', DemoHosts.PORT]]),
    },
    router: {
      name: 'my-pc',
      internet: '203.0.113.7',
      about: `Your PC at home, my-pc, while you're out: your router, at 203.0.113.7, forwards its port ${DemoHosts.FORWARDED_PORT} to the PC's ${DemoHosts.PORT}.`,
      reaches: new Map([['203.0.113.7', DemoHosts.FORWARDED_PORT]]),
    },
  };

  // What you do before Add host reaches the host in each place, as the field starts with
  // the first address that each option has the snippet print: null when there's nothing
  // to change.
  private static readonly TO_CONNECT: Record<PrintedAddresses, Record<HostPlace, string | null>> = {
    name: {
      network: null,
      cloud: "Type its public address, 198.51.100.24, from AWS's console.",
      router: `Look up your home's public address, type it, and change the port to the router's ${DemoHosts.FORWARDED_PORT}.`,
    },
    internet: {
      network: "Type its name, my-pc, in place of your router's address.",
      cloud: null,
      router: `Change the port to the router's ${DemoHosts.FORWARDED_PORT}.`,
    },
    both: {
      network: null,
      cloud: 'Click its public address, 198.51.100.24, under the field.',
      router: `Click your home's address, 203.0.113.7, under the field, and change the port to ${DemoHosts.FORWARDED_PORT}.`,
    },
  };

  // The places, in the order the demos list them.
  static readonly PLACES: HostPlace[] = ['network', 'cloud', 'router'];

  // What the demo says of where the host at place is.
  static about(place: HostPlace) {
    return DemoHosts.HOSTS[place].about;
  }

  // What you do before Add host reaches the host at place, when the snippet prints the
  // addresses printed: null when there's nothing to change.
  static toConnect(place: HostPlace, printed: PrintedAddresses) {
    return DemoHosts.TO_CONNECT[printed][place];
  }

  // The address the field starts with, for the host at place, when the snippet prints the
  // addresses printed: the first in the line.
  static firstPrinted(place: HostPlace, printed: PrintedAddresses) {
    return DemoHosts.addressesPrinted(place, printed)[0] ?? '';
  }

  // The addresses in the line the snippet prints for the host at place, each with its
  // port, as ["my-pc:2222", "203.0.113.7:2222"].
  static printedAt(place: HostPlace, printed: PrintedAddresses) {
    return DemoHosts.addressesPrinted(place, printed).map((address) => `${address}:${DemoHosts.PORT}`);
  }

  // The line the snippet prints for the host at place, with the addresses it prints
  // (printed), as "claude@my-pc:2222 ssh-ed25519 AAAA…".
  static line(place: HostPlace, printed: PrintedAddresses) {
    return `${DemoHosts.USER}@${DemoHosts.printedAt(place, printed).join(',')} ${DemoHosts.KEY}`;
  }

  // What address is to the host at place: its name, the address the internet sees it at,
  // or neither, as for one you typed.
  static kindOf(place: HostPlace, address: string): AddressKind | undefined {
    const host = DemoHosts.HOSTS[place];
    if (address === host.name) return 'name';
    if (address === host.internet) return 'internet';
    return undefined;
  }

  // What the app finds reaching for the host at place at address, on port, from your
  // laptop: null once it's in, or what went wrong, in the app's words (see reachProblem in
  // add-host-dialog/lib/hostCheck.main.ts). Where something answers on another port, it
  // turns the connection away, but for your router, which lets nothing through but the
  // port it forwards. A name the network doesn't know can't be reached at all.
  static reach(place: HostPlace, address: string, port: number): DemoProblem | null {
    const open = DemoHosts.HOSTS[place].reaches.get(address);
    if (open === port) return null;
    if (open !== undefined && place !== 'router') {
      return { what: `${address} doesn't take the app's connections on port ${port}.`, fix: "Run the snippet in New host on it, which starts the app's container there." };
    }
    if (DemoHosts.isIpAddress(address)) {
      return {
        what: `Nothing answered at ${address}.`,
        fix: `Check that it's on, and on this network or the internet, with port ${port} open, such as in an AWS security group.`,
      };
    }
    return { what: `There's no ${address} on the network.`, fix: 'Check the name, or paste the line the snippet printed again.' };
  }

  // What the app finds looking for its container on your laptop, which has none in the
  // demos, as the app says it.
  static reachThisComputer(): DemoProblem {
    return { what: "The app's container isn't on this computer.", fix: 'Start it with the snippet in New host.' };
  }

  private static addressesPrinted(place: HostPlace, printed: PrintedAddresses) {
    const host = DemoHosts.HOSTS[place];
    if (printed === 'name') return [host.name];
    if (printed === 'internet') return [host.internet];
    return [host.name, host.internet];
  }

  // Whether address is an IP address, IPv4 or IPv6, rather than a name.
  private static isIpAddress(address: string) {
    return /^[\d.]+$/.test(address) || address.includes(':');
  }
}
