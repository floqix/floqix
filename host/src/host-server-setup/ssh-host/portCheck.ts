// Whether a port of this host is free for the SSH server to listen on.
import { once } from 'node:events';
import net from 'node:net';

export class PortCheck {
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
