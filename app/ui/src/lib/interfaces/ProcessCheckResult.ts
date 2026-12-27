import type { HealthCheckFinding } from './HealthCheckFinding.ts';

// What the health check of starting a process on a host found (see HealthCheckResult): that new
// ones start and exit, or what's wrong (problem).
export interface ProcessCheckResult extends HealthCheckFinding {
  check: 'process';
  problem?: 'not-exiting' | 'not-working';
}
