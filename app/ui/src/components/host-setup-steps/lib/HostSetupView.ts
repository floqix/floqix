import type { LocalSetupState, RemoteSetupState } from '../../../lib/bridge.ts';

// The host that Add a container sets its container up on, that Add a host sets up, or that
// Reconnect connects to again, as the steps show it now (see HostSetupRun).
export interface HostSetupView {
  // Which of the two it is, as the host server names it (see HostKind): 'container' or
  // 'ssh-host'.
  kind: string;
  // Where the app reaches it, as typed.
  address: string;
  port: string;
  // The host's folder to mount in its container, as typed, or '' for none.
  mount: string;
  // What's wrong with the address, or with the port (onPort), once you've stopped typing, and
  // with the folder, as far as its path alone says.
  problem?: { onPort: boolean; text: string };
  mountProblem?: string;
  // Where getting the container running has got to, when that's on the local machine, or
  // waiting for the host server that the command starts, anywhere else; or neither while
  // there's nowhere to look for it.
  localSetup?: LocalSetupState;
  remoteSetup?: RemoteSetupState;
  // Whether it has taken so long since you copied the command for a remote host that
  // something may be in the way.
  overdue: boolean;
}
