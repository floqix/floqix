import type { HealthFindings } from './HealthFindings.ts';

// How a host is, as its health checks last found (see HostHealth): what they found, and how
// long ago they ran, in seconds (secondsAgo).
export interface HealthReport extends HealthFindings {
  secondsAgo: number;
}
