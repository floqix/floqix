import type { HealthCheckName } from '../protocol.ts';

// Something that's wrong on a host, as one of its health checks found (see HealthChecks): the
// check that failed, and why, which goes only to the server's log.
export interface HealthProblem {
  check: HealthCheckName;
  why: string;
}
