import type { HealthCheckName, HealthCheckResult } from '../protocol.ts';

// How a host is, as its health checks last found (see HostHealth).
export interface HealthReport {
  // The checks that failed, by the names that every app knows, none when the host is healthy.
  failed: HealthCheckName[];
  // How long ago they ran, in seconds.
  secondsAgo: number;
  // What each of them found, for the app to show. A server from before that leaves it out, so
  // Protocol.VERSION didn't change for it.
  results?: HealthCheckResult[];
}
