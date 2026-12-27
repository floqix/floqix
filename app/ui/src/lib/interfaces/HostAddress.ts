import type { HostAccess } from './HostAccess.ts';

// How the app reaches a host, as Add a container, Add a host and Reconnect find it (see
// HostSetupSteps): its address, with the reach and linux that Host has (see HostAccess), left
// out as there.
export interface HostAddress extends HostAccess {
  address: string;
}
