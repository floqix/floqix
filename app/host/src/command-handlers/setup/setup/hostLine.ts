// The line that host-server setup prints for an app from before pairing, whose command pipes
// it no code, and which the app takes back: the host's addresses, its hostname and its
// public IP address, and the SSH server's host key.
import https from 'node:https';
import net from 'node:net';

export class HostLine {
  // What tells the host its public IP address: AWS's, which any machine can ask.
  private static readonly PUBLIC_IP = 'https://checkip.amazonaws.com';

  // Prints the line to paste in the app (see textOf) for what runs the host server, called name,
  // whose SSH server is on port, on the host called hostname (FLOQIX_NAME), with
  // ADDRESS in it when no address was found, and what the port takes for the app to reach
  // it in a cloud.
  static async print(name: string, port: number, hostKey: string, hostname?: string) {
    const addresses = [HostLine.nameOf(hostname), await HostLine.publicIp()].filter((each) => each !== undefined);
    console.log('');
    console.log(`${name} is ready for the app to log in to. Paste this line in its Add a host dialog:`);
    console.log('');
    console.log(HostLine.textOf(addresses.length > 0 ? addresses : ['ADDRESS'], port, hostKey));
    console.log('');
    if (addresses.length === 0) console.log("This host's address couldn't be found: put it in place of ADDRESS.");
    console.log(`The app reaches it on port ${port}: on AWS or another cloud, allow inbound TCP connections on it, such as in its security group.`);
  }

  // The line to paste in the app (see HostLine in the app): the user to log in as, the
  // host's addresses, each on port, and the server's host key (hostKey), as
  // "claude@my-pc:2222,203.0.113.7:2222 ssh-ed25519 AAAA…". An IPv6 address goes in
  // brackets, before its port.
  static textOf(addresses: string[], port: number, hostKey: string) {
    const where = addresses.map((address) => `${address.includes(':') ? `[${address}]` : address}:${port}`);
    return `claude@${where.join(',')} ${hostKey}`;
  }

  // The host's hostname (FLOQIX_NAME), as an address in the line the app takes, or undefined
  // when it isn't one the app would take.
  static nameOf(text?: string) {
    const name = text?.trim();
    return name && /^(?!-)[A-Za-z0-9.-]+$/.test(name) && name.toLowerCase() !== 'localhost' ? name : undefined;
  }

  // This host's public IP address, or undefined when it can't be found in 5 seconds.
  private static async publicIp() {
    const said = (await HostLine.publicIpText()).trim();
    return net.isIP(said) ? said : undefined;
  }

  // What tells the host its public IP address says, or nothing when it doesn't answer in 5
  // seconds.
  private static publicIpText() {
    return new Promise<string>((resolve) => {
      const asked = https.get(HostLine.PUBLIC_IP, { timeout: 5000 }, (reply) => {
        let text = '';
        reply.setEncoding('utf8');
        reply.on('data', (chunk: string) => {
          text += chunk;
        });
        reply.on('end', () => resolve(text));
        reply.on('error', () => resolve(''));
      });
      asked.on('timeout', () => asked.destroy());
      asked.on('error', () => resolve(''));
    });
  }
}
