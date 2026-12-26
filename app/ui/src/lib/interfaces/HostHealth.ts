import type { HostHealthStatus } from '../bridge.ts';

// How a host is, the local machine too: whether a session would work there, which is more than
// whether the app can reach it (see HostHealthMonitor in hostHealthMonitor.main.ts).
export interface HostHealth {
  status: HostHealthStatus;
  // The health checks that fail there, by name (see HealthCheckName in
  // app/host/src/protocol.ts), for what helps put the host right: none unless it's unhealthy.
  // A newer host server may name one that this app doesn't know.
  failed: string[];
}
