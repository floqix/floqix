// The start of a connection: it has to say hello, with the server's version of the protocol,
// before the server carries out any other request.
import { Protocol } from '../../../protocol.ts';
import { Refusal } from '../../../refusal.ts';

export class Handshake {
  private greeted = false;

  // Takes the connection's hello, with the version of the protocol the app speaks
  // (protocol). Rejected when that isn't the server's, saying which of the two to update.
  hello(protocol: number) {
    if (protocol !== Protocol.VERSION) {
      const which = protocol < Protocol.VERSION ? 'the app' : 'the container';
      throw new Refusal(`The app speaks version ${protocol} of the container's protocol, and this container speaks ${Protocol.VERSION}: update ${which}.`);
    }
    this.greeted = true;
    return { protocol: Protocol.VERSION };
  }

  // Rejects a request that comes before hello.
  require() {
    if (!this.greeted) throw new Refusal('Say hello first, with the version of the protocol the app speaks.');
  }
}
