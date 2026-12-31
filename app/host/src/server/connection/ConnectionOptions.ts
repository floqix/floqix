import type { BusEventStore } from '../../busEventStore.ts';
import type { HostServerUpdater } from '../../host-server-updater/hostServerUpdater.ts';
import type { HostHealth } from '../../hostHealth.ts';
import type { PairingCodes } from '../../pairing-codes/pairingCodes.ts';

// What a connection's server is, and what it has beside its processes (see Connection and
// RequestHandlers).
export interface ConnectionOptions {
  // What the server runs on, one of Protocol.HOST_KINDS.
  kind: string;
  // The server's version, or '' for one with none of its own, such as the app's own.
  version: string;
  // The pairing codes the app's commands left, when there are any to prove.
  pairing?: PairingCodes;
  // What checks the host's health, if the server does.
  health?: HostHealth;
  // What updates the server, if it updates itself.
  updater?: HostServerUpdater;
  // What stores the events that the server's event bus receives, if it does.
  busEvents?: BusEventStore;
}
