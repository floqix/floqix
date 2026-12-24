// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: waiting for the app's container on another computer, and pairing with it, for
// Add a container (AddHostStep), all by itself from the moment it has an address, so that
// nothing needs pressing once the command has run there. It looks at the address and port
// again and again, for as long as the popup is open, and tells what it finds there in the
// meantime (RemoteSetupState), so a wrong address or a shut port shows while you can still
// do something about it. Once something takes connections there, it tries to pair with it,
// again and again too, as what's there may be the container only just starting, one from
// before that the command makes again, or something else altogether. It ends once it's
// paired, or once something keeps it from ever being.
import type { RemoteSetupState } from '../../../../../../../../../../lib/bridge.ts';
import { ContainerProblems } from '../containerProblems.main.ts';
import { ContainerSetup } from '../containerSetup.main.ts';
import type { RemoteHost } from './remoteHost.main.ts';

// What a setup asks of the other computer, or of a stand-in for one (see PretendRemoteHost).
export type SetupHost = Pick<RemoteHost, 'look' | 'pair'>;

export class RemoteSetup extends ContainerSetup<RemoteSetupState> {
  // How long it waits before it looks again, in ms.
  private static readonly RETRY_MS = 1500;

  // How long it waits before it signs in again where it was turned away, in ms: OpenSSH's
  // server shuts out an address that fails to more often than about every 6 seconds, for
  // longer each time.
  private static readonly TURNED_AWAY_MS = 7000;

  // How long the connection may go on dropping before it says that what's there isn't the
  // container, in ms: longer than the container takes to start.
  private static readonly STARTING_MS = 15_000;

  private readonly host: SetupHost;
  // Since when the connection has dropped each time, or undefined when it hasn't.
  private droppingSince: number | undefined;
  // What was found there that turned the app away, until it no longer answers.
  private stranger: 'stranger' | 'lapsed' | undefined;

  // A wait for the container on host, which tells what it finds there.
  constructor(host: SetupHost, tell: (state: RemoteSetupState) => void) {
    super(tell);
    this.host = host;
  }

  protected async setUp() {
    this.say({ step: 'look', found: 'looking' });
    for (;;) {
      await this.findSomething();
      if (!this.stranger) this.say({ step: 'pair' });
      const pairing = await this.host.pair(this.signal());
      if (pairing.kind === 'paired') return this.say({ step: 'connected', reach: pairing.reach });
      if (pairing.kind === 'failed') return this.say({ step: 'failed', problem: pairing.problem });
      if (pairing.kind === 'dropped') await this.dropped();
      else await this.turnedAway(pairing.kind);
    }
  }

  protected failed(error: unknown): RemoteSetupState {
    return { step: 'failed', problem: ContainerProblems.ofWaiting(error) };
  }

  // Resolves once something takes connections at the address and port, however long that
  // takes, saying what's there in the meantime.
  private async findSomething() {
    for (;;) {
      const answer = await this.host.look(this.signal());
      if (answer === 'open') return;
      this.droppingSince = undefined;
      this.stranger = undefined;
      this.say({ step: 'look', found: answer === 'closed' ? 'computer' : answer === 'none' ? 'nothing' : 'unknown' });
      await this.wait(RemoteSetup.RETRY_MS);
    }
  }

  // The connection dropped before anything answered, as it does while the container starts.
  private async dropped() {
    this.droppingSince ??= Date.now();
    if (Date.now() - this.droppingSince >= RemoteSetup.STARTING_MS) this.sayStranger('stranger');
    await this.wait(RemoteSetup.RETRY_MS);
  }

  // What's there turned the app away, as something the command hasn't run on does, or proved
  // the code no more, as it was kept too long. A container says so once, as the code goes
  // with it, and then that it knows of none, which is still because it lapsed.
  private async turnedAway(why: 'turned-away' | 'lapsed') {
    this.droppingSince = undefined;
    this.sayStranger(why === 'lapsed' || this.stranger === 'lapsed' ? 'lapsed' : 'stranger');
    await this.wait(RemoteSetup.TURNED_AWAY_MS);
  }

  private sayStranger(found: 'stranger' | 'lapsed') {
    this.stranger = found;
    this.say({ step: 'look', found });
  }
}
