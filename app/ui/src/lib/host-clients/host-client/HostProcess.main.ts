import type { ProcessEvent } from '../../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import type { HostServerConnection } from '../../hostServerConnection.main.ts';

// A process the app runs on a host, as the app's connection to the host (HostConnection)
// knows it: its name there, which the host server knows it by; what it does each time the
// app has connected to the host server (connected), such as start the process the first
// time and take it up where it left it after a reconnect; each of its events, as it comes
// (take); and whether it runs on as the app quits, for the app to take up when it opens
// again (outlivesApp), rather than end with it. One that wants to know is
// also told why, each time the app tried to connect and couldn't (unreached).
export interface HostProcess {
  readonly name: string;
  connected(server: HostServerConnection): void;
  take(event: ProcessEvent): void;
  outlivesApp(): boolean;
  unreached?(why: string): void;
}
