// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the app is paired with the host, with the line that says how to reach it from then on
// (reach, see HostLine), and the user Claude runs as there, which a container from before it
// said so, and a host reconnected to, leave out (see RemoteHost).
import { ConnectOutcome } from './connectOutcome.main.ts';

export class PairedOutcome extends ConnectOutcome {
  readonly reach: string;
  readonly user?: string;

  constructor(reach: string, user?: string) {
    super();
    this.reach = reach;
    this.user = user;
  }
}
