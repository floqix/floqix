import type { HealthCheckFinding } from './HealthCheckFinding.ts';

// What the health check of the server Claude uses found on a host (see HealthCheckResult):
// the server's hostname, and whether the host can't connect to it (problem).
export interface ApiCheckResult extends HealthCheckFinding {
  check: 'api';
  hostname: string;
  problem?: 'no-connection';
}
