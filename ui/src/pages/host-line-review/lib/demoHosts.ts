// What went wrong reaching a host, and what to do about it, as the app says it.
export type DemoProblem = { what: string; fix: string };

// The pretend host of the review's demo, and what the app would find reaching for it from
// your laptop, which the demo shows in place of a real check. Its name, addresses and key
// are made up, the addresses from the ranges set aside for examples, so none is anyone's.
export class DemoHosts {
  // The host's name, which its snippet prints, and the user the line signs in as, the
  // port the snippet publishes the container's SSH server on, and the server's key.
  static readonly NAME = 'my-pc';
  static readonly USER = 'claude';
  static readonly PORT = 2222;
  static readonly KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIM2xW8b5Tq0rVd4kP9fLs7NcE3hYgJ6uA1oZt8RvKw0e';

  // Where your laptop reaches the container's SSH server: the host's name, and its address
  // on your network, each on the port the snippet published.
  private static readonly REACHES = new Map([
    [DemoHosts.NAME, DemoHosts.PORT],
    ['192.168.1.20', DemoHosts.PORT],
  ]);

  // The line the snippet prints, as "claude@my-pc:2222 ssh-ed25519 AAAA…".
  static line() {
    return `${DemoHosts.USER}@${DemoHosts.NAME}:${DemoHosts.PORT} ${DemoHosts.KEY}`;
  }

  // What the app finds reaching for the host at address, on port, from your laptop: null
  // once it's in, or what went wrong, in the app's words (see reachProblem in
  // add-host-dialog/lib/hostCheck.main.ts). Where the host answers on another port, it
  // turns the connection away; an IP address that isn't the host's doesn't answer; and a
  // name the network doesn't know can't be reached at all.
  static reach(address: string, port: number): DemoProblem | null {
    const open = DemoHosts.REACHES.get(address);
    if (open === port) return null;
    if (open !== undefined) {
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
  // demo, as the app says it.
  static reachThisComputer(): DemoProblem {
    return { what: "The app's container isn't on this computer.", fix: 'Start it with the snippet in New host.' };
  }

  // Whether address is an IP address, IPv4 or IPv6, rather than a name.
  private static isIpAddress(address: string) {
    return /^[\d.]+$/.test(address) || address.includes(':');
  }
}
