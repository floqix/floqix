import type { HostClient } from '../host-clients/host-client/hostClient.main.ts';

// Whether the app can reach a host, as its client says (see HostClient): its status now,
// 'connected', 'connecting' or 'offline', and since when it can't reach it, as a Date.now()
// time, or undefined while it can, and until it first has (offlineSince).
export interface HostConnectionStatus {
  status(): string;
  offlineSince: HostClient['offlineSince'];
}
