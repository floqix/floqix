import type { ConnectOutcome } from './connect-outcome/connectOutcome.main.ts';
import type { PortAnswer } from './port-answer/portAnswer.main.ts';

// What a setup asks of the remote host (RemoteHost), or of a mock of one (MockRemoteHost, and
// ScriptedHost in the tests): what's at its address and port now (look), and how an attempt
// at reconnecting to it (reconnect) or pairing with it (pair) ended. signal ends each.
export interface SetupHost {
  look(signal: AbortSignal): Promise<PortAnswer>;
  reconnect(signal: AbortSignal): Promise<ConnectOutcome>;
  pair(signal: AbortSignal): Promise<ConnectOutcome>;
}
