// A TCP port of this host, for the SSH server to listen on (see SshServer).
import { once } from 'node:events';
import net from 'node:net';

export class TcpPort {
  // Whether nothing listens on port, on any of the host's addresses.
  static async isFree(port: number) {
    const server = net.createServer();
    try {
      server.listen(port);
      await once(server, 'listening');
    } catch {
      return false;
    }
    server.close();
    await once(server, 'close');
    return true;
  }
}
