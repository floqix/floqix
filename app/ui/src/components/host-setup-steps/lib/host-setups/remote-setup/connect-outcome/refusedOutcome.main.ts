// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: something answered, but it hasn't authorized the app's key, as when the command hasn't
// run there yet: another SSH server, or a host server that's there from before. A host
// server from an older version of the app counts as refused too, as the command updates it,
// and so does one that doesn't know the pairing code.
import { ConnectFailure } from './connectFailure.main.ts';

export class RefusedOutcome extends ConnectFailure {}
