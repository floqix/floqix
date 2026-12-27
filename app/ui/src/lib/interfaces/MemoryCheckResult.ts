import type { HealthCheckFinding } from './HealthCheckFinding.ts';

// What the health check of a host's memory found (see HealthCheckResult): how much is available
// and how much there is, in bytes, and whether it's too little (problem).
export interface MemoryCheckResult extends HealthCheckFinding {
  check: 'memory';
  available: number;
  total: number;
  problem?: 'low-memory';
}
