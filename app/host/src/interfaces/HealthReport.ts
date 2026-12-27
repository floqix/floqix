import type { HealthCheckResult } from './HealthCheckResult.ts';

// How a host is, as its health checks last found (see HostHealth).
export interface HealthReport {
  // The checks that failed, none when the host is healthy, by the names that every app knows:
  // that there's room on the disks that claude and the server use, and files can be written to
  // them (disk); that there's memory left (memory); that a program can start and exit there
  // (process); and that claude is installed and signed in, and the host can connect to the
  // server that claude uses (claude). A newer server may check more.
  failed: string[];
  // How long ago they ran, in seconds.
  secondsAgo: number;
  // What each of them found, for the app to show. A server from before that leaves it out, so
  // Protocol.VERSION didn't change for it.
  results?: HealthCheckResult[];
}
