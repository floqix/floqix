import type { RemoteSetupState } from '../../../../../../../../../../../lib/bridge.ts';

// The remote host that Add a container waits for its container on, as it shows it now (see
// RemoteSetupRun).
export interface RemoteHostView {
  // Where the app reaches it, as typed.
  address: string;
  port: string;
  // What's wrong with the address or the port, once you've stopped typing.
  problem?: { field: 'address' | 'port'; text: string };
  // Where waiting for the container there has got to, or undefined while there's nowhere to
  // look for it.
  setup?: RemoteSetupState;
  // Whether it has taken so long since you copied the command that something may be in the
  // way.
  overdue: boolean;
}
