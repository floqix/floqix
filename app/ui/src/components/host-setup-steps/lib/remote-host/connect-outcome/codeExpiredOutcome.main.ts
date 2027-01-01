// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the host server no longer proves the pairing code, as it kept it for 15 minutes.
import { ConnectOutcome } from './connectOutcome.main.ts';

export class CodeExpiredOutcome extends ConnectOutcome {}
