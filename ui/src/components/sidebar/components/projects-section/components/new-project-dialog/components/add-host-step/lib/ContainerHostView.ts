import type { LocalSetupState, RemoteSetupState } from '../../../../../../../../../lib/bridge.ts';

// The host that Add a container sets its container up on, as it shows it now (see
// ContainerSetupRun).
export interface ContainerHostView {
  // Where the app reaches it, as typed.
  address: string;
  port: string;
  // What's wrong with the address or the port, once you've stopped typing.
  problem?: { field: 'address' | 'port'; text: string };
  // Where getting the container running has got to, when the host is the local machine, or
  // waiting for it, on a remote host; or neither while there's nowhere to look for it.
  localSetup?: LocalSetupState;
  remoteSetup?: RemoteSetupState;
  // Whether it has taken so long since you copied the command for a remote host that
  // something may be in the way.
  overdue: boolean;
}
