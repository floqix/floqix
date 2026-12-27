import type { HostStatus } from '../bridge.ts';

// How the app's connection to a host is (see HostClient): whether the app can reach the host
// now, or is trying to because you asked (status), and since when it can't, as a Date.now()
// time, or undefined while it can (offlineSince). Code that reads only these, such as
// AllSessions, takes this rather than a whole HostClient.
export interface HostConnectionState {
  status(): HostStatus;
  offlineSince(): number | undefined;
}
