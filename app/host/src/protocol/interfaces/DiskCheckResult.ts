import type { HealthCheckResult } from './HealthCheckResult.ts';

// What the disk check found (see HealthCheckResult): the disk of folder, with how much of it is
// free and how big it is, in bytes, where its file system says.
export interface DiskCheckResult extends HealthCheckResult {
  folder?: string;
  free?: number;
  total?: number;
}
