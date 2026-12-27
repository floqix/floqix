import type { HealthCheckName, HealthCheckResult } from '../protocol.ts';

// What a host's health checks found: the checks that failed, by the names that every app
// knows, none when the host is healthy (failed), and what each of them found, for the app to
// show (results), which a server from before that leaves out, so Protocol.VERSION didn't
// change for it. A HealthReport says how long ago they ran too, and the app keeps when they
// ran (see HostHealthMonitor).
export interface HealthChecksFound {
  failed: HealthCheckName[];
  results?: HealthCheckResult[];
}
