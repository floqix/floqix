import type { BusEventStore } from '../../bus-event-store/busEventStore.ts';
import type { HostServerUpdater } from '../host-server-updater/hostServerUpdater.ts';
import type { PairingCodes } from '../../pairing-codes/pairingCodes.ts';
import type { CopiesFolder } from '../copies-folder/copiesFolder.ts';
import type { HostHealth } from '../hostHealth.ts';

// What a connection's server is, and what it has beside its processes (see Connection and
// RequestHandlers).
export interface ConnectionOptions {
  // What the server runs on, one of Protocol.HOST_KINDS.
  kind: string;
  // The server's version, or '' for one with none of its own, such as the app's own.
  version: string;
  // The copies of your skills and plugins that claudes there can start with.
  copies: CopiesFolder;
  // The pairing codes that the app's commands left.
  pairingCodes: PairingCodes;
  // How the host is, which the server checks.
  health: HostHealth;
  // What updates the server, if it updates itself.
  updater?: HostServerUpdater;
  // What stores the events that the server's event bus receives.
  busEvents: BusEventStore;
}
