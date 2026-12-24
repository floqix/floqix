import type { RemoteSetupState } from '../../../../lib/bridge.ts';

// Where a demo's connection to its mock host has got to, as Add a host shows it.
export interface ConnectionView {
  address: string;
  port: string;
  // Whether the address and the port are valid, so the app looks for the host.
  valid: boolean;
  // Whether the app's command has run on the host, and whether the host responds at all.
  commandRan: boolean;
  responds: boolean;
  // What the app has found, in the words that Add a container's address field reads.
  found: RemoteSetupState | undefined;
  // Whether it has waited so long that something may be in the way.
  overdue: boolean;
  // How many seconds until the app next tries to log in, or null while it doesn't.
  nextLogin: number | null;
  // How many seconds the setup after the connection has run, or null before it.
  setupSeconds: number | null;
}
