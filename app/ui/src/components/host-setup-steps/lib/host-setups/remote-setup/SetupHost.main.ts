import type { PortAnswer } from './portProbe.main.ts';
import type { RemotePairing, RemoteReconnection } from './remoteHost.main.ts';

// What setting a host up asks of the remote host (see RemoteSetup), which RemoteHost does
// for real, and MockRemoteHost and the tests' ScriptedHost do as they're told: what's at its
// address and port now (look), reconnecting to it with the host key the app trusts
// (reconnect), and pairing with its host server (pair). signal ends each.
export interface SetupHost {
  look(signal: AbortSignal): Promise<PortAnswer>;
  reconnect(signal: AbortSignal): Promise<RemoteReconnection>;
  pair(signal: AbortSignal): Promise<RemotePairing>;
}
