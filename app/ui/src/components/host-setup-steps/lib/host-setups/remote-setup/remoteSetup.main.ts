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
import { CodeExpiredOutcome } from './connect-outcome/codeExpiredOutcome.main.ts';
import { DroppedOutcome } from './connect-outcome/droppedOutcome.main.ts';
import { FailedOutcome } from './connect-outcome/failedOutcome.main.ts';
import { PairedOutcome } from './connect-outcome/pairedOutcome.main.ts';
import { UnknownHostOutcome } from './connect-outcome/unknownHostOutcome.main.ts';
import type { SetupHost } from './SetupHost.main.ts';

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
  // Since when the connection has dropped each time, left out when it hasn't.
  private droppingSince?: number;
  // Whether what's there didn't pair with the app, and whether that was because the code
  // expired, until it no longer answers.
  private refused = false;
  private codeExpired = false;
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
      if (!this.refused) this.say({ step: 'pair' });
      const pairing = await this.connect();
      if (pairing instanceof PairedOutcome) return this.say({ step: 'connected', reach: pairing.reach, user: pairing.user });
      if (pairing instanceof FailedOutcome) return this.say({ step: 'failed', problem: pairing.problem });
      if (pairing instanceof DroppedOutcome) await this.dropped();
      else await this.wasRefused(pairing instanceof CodeExpiredOutcome);
    }
  }

  protected failed(error: unknown): RemoteSetupState {
    return { step: 'failed', problem: SetupProblems.ofWaiting(this.kind, error) };
  }

  // Connects to what's there, once: as the app did before, when it's a host it knows, or else
  // by pairing with it.
  private async connect() {
    if (!this.unknown) {
      const reconnection = await this.host.reconnect(this.signal());
      if (!(reconnection instanceof UnknownHostOutcome)) return reconnection;
      this.unknown = true;
    }
    return this.host.pair(this.signal());
  }

  // Resolves once something accepts connections at the address and port, however long that
  // takes, saying what's there in the meantime.
  private async findSomething() {
    for (;;) {
      const answer = await this.host.look(this.signal());
      if (answer.isOpen()) return;
      this.droppingSince = undefined;
      this.refused = false;
      this.codeExpired = false;
      this.unknown = false;
      this.say(answer.lookState());
      await this.wait(RemoteSetup.RETRY_MS);
    }
  }

  // The connection dropped before anything answered, as it does while the host server starts.
  private async dropped() {
    this.droppingSince ??= Date.now();
    if (Date.now() - this.droppingSince >= RemoteSetup.STARTING_MS) this.sayRefused(false);
    await this.wait(RemoteSetup.RETRY_MS);
  }

  // What's there refused the app, as anything does until the command has run there, or
  // didn't prove the code, which had expired (codeExpired). A host server says so once, as
  // the code goes with it, and then that it keeps none, which is still because the code
  // expired.
  private async wasRefused(codeExpired: boolean) {
    this.droppingSince = undefined;
    this.sayRefused(codeExpired || this.codeExpired);
    await this.wait(RemoteSetup.REFUSED_MS);
  }

  // Says that what's there didn't pair with the app: because the code expired
  // (codeExpired), or because it hasn't authorized the app's key.
  private sayRefused(codeExpired: boolean) {
    this.refused = true;
    this.codeExpired = codeExpired;
    this.say({ step: 'look', found: codeExpired ? 'code-expired' : 'unauthorized' });
  }
}
