// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the host server proved the pairing code, with a proof tied to the key ssh was shown
// (hostKey), which nothing in its place could have made (see PairingAttempt). Claude runs
// there as user, which a container from before it said so leaves out.
import { ConnectOutcome } from './connectOutcome.main.ts';

export class ProvedOutcome extends ConnectOutcome {
  readonly hostKey: string;
  readonly user?: string;

  constructor(hostKey: string, user?: string) {
    super();
    this.hostKey = hostKey;
    this.user = user;
  }
}
