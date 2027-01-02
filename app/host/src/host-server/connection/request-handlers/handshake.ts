// The start of a connection: it has to say hello, with the server's version of the protocol,
// and the kind of host it expects, before the server carries out any other request. The
// server answers with its protocol and its own version, for the app to tell whether there's
// a newer one, whether it can update itself to that, that it keeps copies of your skills and
// plugins for the claudes of every project (see CopiesFolder), and that it starts claude with the
// copies in a project's .floqix folder, which an app up to version 1.12.0 keeps there.
import { Protocol } from '../../../protocol/protocol.ts';
import { Refusal } from '../../../refusal/refusal.ts';

export class Handshake {
  private readonly kind: string;
  private readonly version: string;
  private readonly updatesItself: boolean;
  private greeted = false;

  // For a server that runs on kind (one of Protocol.HOST_KINDS), at version, which is empty
  // where it has none, as on the local machine, whose host server is the app's own, and which
  // can update itself, or not (updatesItself).
  constructor(kind: string, version: string, updatesItself: boolean) {
    this.kind = kind;
    this.version = version;
    this.updatesItself = updatesItself;
  }

  // Takes the connection's hello, with the version of the protocol the app speaks
  // (protocol), and the kind of host it expects (expected), if it says. Rejected when the
  // server runs on the other kind, saying which, or when the protocol isn't the server's,
  // saying which of the two to update.
  hello(protocol: number, expected?: string) {
    if (expected !== undefined && expected !== this.kind) throw new Refusal(Protocol.wrongHostKind(this.kind));
    if (protocol !== Protocol.VERSION) {
      const which = protocol < Protocol.VERSION ? 'the app' : 'the container';
      throw new Refusal(`The app speaks version ${protocol} of the container's protocol, and this container speaks ${Protocol.VERSION}: update ${which}.`);
    }
    this.greeted = true;
    return { protocol: Protocol.VERSION, version: this.version, keepsCopies: true, loadsCopies: true, ...(this.updatesItself && { updatesItself: true }) };
  }

  // Rejects a request that comes before hello.
  require() {
    if (!this.greeted) throw new Refusal('Say hello first, with the version of the protocol the app speaks.');
  }
}
