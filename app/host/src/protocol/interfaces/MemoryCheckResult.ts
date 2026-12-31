import type { HealthCheckResult } from './HealthCheckResult.ts';

// What the memory check found (see HealthCheckResult): how much of it is available, and how much
// there is, in bytes.
export interface MemoryCheckResult extends HealthCheckResult {
  available: number;
  total: number;
}
