// A server on this machine for the tests, which takes every connection and says nothing, for
// the health check to connect to in place of the one that claude uses.
import { once } from 'node:events';
import net, { type AddressInfo } from 'node:net';

export class ListeningServer {
  private readonly server = net.createServer((socket) => socket.on('error', () => {}).resume());

  private constructor() {}

  // One that listens, at a free port.
  static async start() {
    const listening = new ListeningServer();
    listening.server.listen(0, '127.0.0.1');
    await once(listening.server, 'listening');
    return listening;
  }

  url() {
    // It listens on a port, not at a path, so its address is one of these.
    return `http://127.0.0.1:${(this.server.address() as AddressInfo).port}`;
  }

  close() {
    this.server.close();
  }
}
