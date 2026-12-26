import type { HealthCheckName } from '../protocol.ts';

// How a host is, as its health checks last found (see HostHealth): the checks that failed, none
// when it's healthy, and how long ago they ran, in seconds.
export interface HealthReport {
  failed: HealthCheckName[];
  secondsAgo: number;
}
