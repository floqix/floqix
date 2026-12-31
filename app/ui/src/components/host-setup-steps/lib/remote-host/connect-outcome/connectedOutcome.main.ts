// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the host server answered, on the host whose key the app has (see ReconnectAttempt).
import { ConnectOutcome } from './connectOutcome.main.ts';

export class ConnectedOutcome extends ConnectOutcome {}
