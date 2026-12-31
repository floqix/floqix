// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the connection ended before anything answered, as when the host server has only just
// started, and its SSH server isn't up yet.
import { ConnectFailure } from './connectFailure.main.ts';

export class DroppedOutcome extends ConnectFailure {}
