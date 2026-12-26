// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: waiting for the host server that the app's command starts on a remote host, in a
// container or on the host itself, and pairing with it, for Add a container, Add a host and
// Reconnect (see HostSetupSteps), all by itself from the moment it has an address, so that
// nothing needs pressing once the command has run there. It looks at the address and port
// again and again, for as long as the dialog is open, and tells what it finds there in the
// meantime (RemoteSetupState), so a wrong address or a closed port shows while you can still
// do something about it. Once something accepts connections there, it tries to pair with it,
// again and again too, as what's there may be the host server only just starting, one from
// before that the command replaces, or something else altogether. A host that the app has
// already, it first tries to connect to as it did before, which takes no command, and it only
// pairs with one that proves another host key. It ends once it's paired, or once something
// keeps it from ever being.
import type { HostKind, RemoteSetupState } from '../../../../../lib/bridge.ts';
import { SetupProblems } from '../setupProblems.main.ts';
import { HostSetup } from '../hostSetup.main.ts';
import type { RemoteHost, RemotePairing } from './remoteHost.main.ts';

// What a setup asks of the remote host, or of a mock of one (see MockRemoteHost).
export type SetupHost = Pick<RemoteHost, 'look' | 'reconnect' | 'pair'>;

export class RemoteSetup extends HostSetup<RemoteSetupState> {
  // How long it waits before it looks again, in ms.
  private static readonly RETRY_MS = 1500;

  // How long it waits before it tries again where it was refused, in ms: OpenSSH's server
  // stops accepting connections from an address that fails to log in more often than about
  // every 6 seconds, for longer each time.
  private static readonly REFUSED_MS = 7000;

  // How long the connection may go on dropping before it says that what's there isn't the host
  // server, in ms: longer than it takes to start.
  private static readonly STARTING_MS = 15_000;

  private readonly kind: HostKind;
  private readonly host: SetupHost;
  // Since when the connection has dropped each time, or undefined when it hasn't.
  private droppingSince: number | undefined;
  // Why what's there didn't pair with the app, until it no longer answers.
  private refusal: 'unauthorized' | 'code-expired' | undefined;
  // Whether what's there isn't a host that the app knows, so only pairing with it helps, until
  // it no longer answers.
  private unknown = false;

  // A wait for the host server on host, a host of the kind given, which tells what it finds
  // there.
  constructor(kind: HostKind, host: SetupHost, tell: (state: RemoteSetupState) => void) {
    super(tell);
    this.kind = kind;
    this.host = host;
  }

  protected async setUp() {
    this.say({ step: 'look', found: 'looking' });
    for (;;) {
      await this.findSomething();
      if (!this.refusal) this.say({ step: 'pair' });
      const pairing = await this.connect();
      if (pairing.kind === 'paired') return this.say({ step: 'connected', reach: pairing.reach, user: pairing.user });
      if (pairing.kind === 'failed') return this.say({ step: 'failed', problem: pairing.problem });
      if (pairing.kind === 'dropped') await this.dropped();
      else await this.refused(pairing.kind);
    }
  }

  protected failed(error: unknown): RemoteSetupState {
    return { step: 'failed', problem: SetupProblems.ofWaiting(this.kind, error) };
  }

  // Connects to what's there, once: as the app did before, when it's a host it knows, or else
  // by pairing with it.
  private async connect(): Promise<RemotePairing> {
    if (!this.unknown) {
      const reconnection = await this.host.reconnect(this.signal());
      if (reconnection.kind !== 'unknown') return reconnection;
      this.unknown = true;
    }
    return this.host.pair(this.signal());
  }

  // Resolves once something accepts connections at the address and port, however long that
  // takes, saying what's there in the meantime.
  private async findSomething() {
    for (;;) {
      const answer = await this.host.look(this.signal());
      if (answer === 'open') return;
      this.droppingSince = undefined;
      this.refusal = undefined;
      this.unknown = false;
      this.say({ step: 'look', found: answer });
      await this.wait(RemoteSetup.RETRY_MS);
    }
  }

  // The connection dropped before anything answered, as it does while the host server starts.
  private async dropped() {
    this.droppingSince ??= Date.now();
    if (Date.now() - this.droppingSince >= RemoteSetup.STARTING_MS) this.sayRefused('unauthorized');
    await this.wait(RemoteSetup.RETRY_MS);
  }

  // What's there refused the app, as anything does until the command has run there, or
  // didn't prove the code, which had expired. A host server says so once, as the code goes
  // with it, and then that it keeps none, which is still because the code expired.
  private async refused(why: 'refused' | 'code-expired') {
    this.droppingSince = undefined;
    this.sayRefused(why === 'code-expired' || this.refusal === 'code-expired' ? 'code-expired' : 'unauthorized');
    await this.wait(RemoteSetup.REFUSED_MS);
  }

  private sayRefused(refusal: 'unauthorized' | 'code-expired') {
    this.refusal = refusal;
    this.say({ step: 'look', found: refusal });
  }
}
