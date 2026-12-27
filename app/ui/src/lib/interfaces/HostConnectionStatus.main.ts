import type { HostStatus } from '../bridge.ts';

// Whether the app can reach a host, as its client says (see HostClient): its status now, and
// since when it can't reach it, as a Date.now() time, or undefined while it can, and until it
// first has (offlineSince).
export interface HostConnectionStatus {
  status(): HostStatus;
  offlineSince(): number | undefined;
}
