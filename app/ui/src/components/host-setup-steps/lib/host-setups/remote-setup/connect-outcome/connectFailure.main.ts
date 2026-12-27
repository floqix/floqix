// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how an attempt at connecting failed, by what kept the connection from opening, as any
// attempt may (see ConnectFailures): it dropped (DroppedOutcome), was refused
// (RefusedOutcome), or failed in a way that trying again won't change (FailedOutcome).
import { ConnectOutcome } from './connectOutcome.main.ts';

export abstract class ConnectFailure extends ConnectOutcome {}
