// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the SSH server there proved another host key than the one the app has, so it may be
// another host, or the same one set up anew, which only pairing with it can tell. It's
// unknown too when the app hasn't paired with it before.
import { ConnectOutcome } from './connectOutcome.main.ts';

export class UnknownHostOutcome extends ConnectOutcome {}
