// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the base class of a remote host, at the address and port you gave Add a container,
// Add a host or Reconnect, where the command that the app shows starts the host server, in a
// container or on the host itself: the real one (RealRemoteHost), which the app reaches over
// SSH; a mock of one, in an app started with --mock-hosts (MockRemoteHost); and the one that
// the tests script (ScriptedRemoteHost). RemoteHostProvider says which of them the app sets up.
// Setting it up takes the same steps whichever it is, and each looks at its port, reconnects
// and pairs in its own way.
import type { PairingRequest, RemoteSetupState } from '../../../../lib/bridge.ts';
import type { SetupRun } from '../../../../lib/setup-run/setupRun.main.ts';
import { SetupProblems } from '../../../../lib/setupProblems.main.ts';
import { CodeExpiredOutcome } from './connect-outcome/codeExpiredOutcome.main.ts';
import type { ConnectOutcome } from './connect-outcome/connectOutcome.main.ts';
import { DroppedOutcome } from './connect-outcome/droppedOutcome.main.ts';
import { FailedOutcome } from './connect-outcome/failedOutcome.main.ts';
import { PairedOutcome } from './connect-outcome/pairedOutcome.main.ts';
import { UnknownHostOutcome } from './connect-outcome/unknownHostOutcome.main.ts';
import type { PortAnswer } from './port-answer/portAnswer.main.ts';

export abstract class RemoteHost {
  // How long the app waits before it looks at the host again, in ms.
  private static readonly RETRY_MS = 1500;

  // How long the app waits before it tries again where it was refused, in ms: OpenSSH's server
  // stops accepting connections from an address that fails to log in more often than about
  // every 6 seconds, for longer each time.
  private static readonly REFUSED_MS = 7000;

  // How long the connection may go on dropping before the app says that what's there isn't the
  // host server, in ms: longer than it takes to start.
  private static readonly STARTING_MS = 15_000;

  // The host as the page asked for it: its kind, its address and port, the code to pair with it,
  // and the line that reached it until now, if there's one.
  protected readonly request: PairingRequest;
  // Since when the connection has dropped each time, left out when it hasn't.
  private droppingSince?: number;
  // Whether what's there didn't pair with the app, and whether that was because the code
  // expired, until it no longer answers.
  private refused = false;
  private codeExpired = false;
  // Whether what's there isn't a host that the app knows, so only pairing with it helps, until
  // it no longer answers.
  private unknown = false;

  // The host that request names.
  constructor(request: PairingRequest) {
    this.request = request;
  }

  // Waits for the host server that the command starts there, and pairs with it, all by itself
  // from the moment the host has an address, so that nothing needs pressing once the command has
  // run there. It looks at the address and port again and again, until run is ended, and says
  // what it finds there in the meantime (RemoteSetupState), so a wrong address or a closed port
  // shows while you can still do something about it. Once something accepts connections there, it
  // tries to pair with it, again and again too, as what's there may be the host server only just
  // starting, one from before that the command replaces, or something else altogether. A host
  // that the app has already, it first tries to connect to as it did before, which takes no
  // command, and it only pairs with one that proves another host key. It resolves once it's
  // paired, or once something keeps it from ever being.
  async setUp(run: SetupRun<RemoteSetupState>) {
    try {
      run.say({ step: 'look', found: 'looking' });
      for (;;) {
        await this.findSomething(run);
        if (!this.refused) run.say({ step: 'pair' });
        const pairing = await this.connect(run.signal);
        if (pairing instanceof PairedOutcome) return run.say({ step: 'connected', reach: pairing.reach, user: pairing.user });
        if (pairing instanceof FailedOutcome) return run.say({ step: 'failed', problem: pairing.problem });
        if (pairing instanceof DroppedOutcome) await this.dropped(run);
        else await this.wasRefused(run, pairing instanceof CodeExpiredOutcome);
      }
    } catch (error) {
      run.say({ step: 'failed', problem: SetupProblems.ofWaiting(this.request.kind, error) });
    }
  }

  // What's at the address and port now. signal ends the look.
  protected abstract look(signal: AbortSignal): Promise<PortAnswer>;

  // Tries to connect to the host server there, once, as the app did before, and says how that
  // ended: paired (PairedOutcome), as a host that still knows the app is; unknown
  // (UnknownHostOutcome), as when the app hasn't paired with it before; or that it dropped, was
  // refused or failed. signal ends the attempt, as dropped.
  protected abstract reconnect(signal: AbortSignal): Promise<ConnectOutcome>;

  // Tries to pair with the host server there, once, and says how that ended: paired, with the
  // line that says how to reach the host from then on; because the code expired
  // (CodeExpiredOutcome); or that it dropped, was refused or failed. signal ends the attempt, as
  // dropped.
  protected abstract pair(signal: AbortSignal): Promise<ConnectOutcome>;

  // Connects to what's there, once: as the app did before, when it's a host it knows, or else
  // by pairing with it.
  private async connect(signal: AbortSignal) {
    if (!this.unknown) {
      const reconnection = await this.reconnect(signal);
      if (!(reconnection instanceof UnknownHostOutcome)) return reconnection;
      this.unknown = true;
    }
    return this.pair(signal);
  }

  // Resolves once something accepts connections at the address and port, however long that
  // takes, saying what's there in the meantime.
  private async findSomething(run: SetupRun<RemoteSetupState>) {
    for (;;) {
      const answer = await this.look(run.signal);
      if (answer.isOpen()) return;
      this.droppingSince = undefined;
      this.refused = false;
      this.codeExpired = false;
      this.unknown = false;
      run.say(answer.lookState());
      await run.wait(RemoteHost.RETRY_MS);
    }
  }

  // The connection dropped before anything answered, as it does while the host server starts.
  private async dropped(run: SetupRun<RemoteSetupState>) {
    this.droppingSince ??= Date.now();
    if (Date.now() - this.droppingSince >= RemoteHost.STARTING_MS) this.sayRefused(run, false);
    await run.wait(RemoteHost.RETRY_MS);
  }

  // What's there refused the app, as anything does until the command has run there, or
  // didn't prove the code, which had expired (codeExpired). A host server says so once, as
  // the code goes with it, and then that it keeps none, which is still because the code
  // expired.
  private async wasRefused(run: SetupRun<RemoteSetupState>, codeExpired: boolean) {
    this.droppingSince = undefined;
    this.sayRefused(run, codeExpired || this.codeExpired);
    await run.wait(RemoteHost.REFUSED_MS);
  }

  // Says that what's there didn't pair with the app: because the code expired
  // (codeExpired), or because it hasn't authorized the app's key.
  private sayRefused(run: SetupRun<RemoteSetupState>, codeExpired: boolean) {
    this.refused = true;
    this.codeExpired = codeExpired;
    run.say({ step: 'look', found: codeExpired ? 'code-expired' : 'unauthorized' });
  }
}
