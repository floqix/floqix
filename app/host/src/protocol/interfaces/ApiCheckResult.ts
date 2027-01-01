import type { HealthCheckResult } from './HealthCheckResult.ts';

// What the api check found (see HealthCheckResult), of the server that claude uses, at
// hostname.
export interface ApiCheckResult extends HealthCheckResult {
  hostname: string;
}
