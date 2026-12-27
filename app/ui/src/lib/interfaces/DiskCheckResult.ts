import type { HealthCheckFinding } from './HealthCheckFinding.ts';

// What the health check of a host's disk found (see HealthCheckResult): the folder it checked,
// how much is free and how much there is, in bytes, and what's wrong, if anything (problem).
export interface DiskCheckResult extends HealthCheckFinding {
  check: 'disk';
  folder?: string;
  free?: number;
  total?: number;
  problem?: 'low-space' | 'low-inodes' | 'not-working';
}
