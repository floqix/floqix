import type { BusEventStore } from '../../busEventStore.ts';
import type { HostServerUpdate } from '../../host-server-update/hostServerUpdate.ts';
import type { HostHealth } from '../../hostHealth.ts';
import type { Pairing } from '../../pairing.ts';
import type { HostKind } from '../../protocol.ts';

// What a connection's server is, and what it has beside its processes (see Connection and
// RequestHandlers).
export interface ConnectionOptions {
  // What the server runs on.
  kind: HostKind;
  // The server's version, or '' for one with none of its own, such as the app's own.
  version: string;
  // The pairing codes the app's commands left, when there are any to prove.
  pairing?: Pairing;
  // What checks the host's health, if the server does.
  health?: HostHealth;
  // What updates the server, if it updates itself.
  update?: HostServerUpdate;
  // What stores the events that the server's event bus receives, if it does.
  busEvents?: BusEventStore;
}
