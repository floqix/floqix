import type { HealthChecksFound } from './HealthChecksFound.ts';

// How a host is, as its health checks last found (see HostHealth): what they found (see
// HealthChecksFound), and how long ago they ran, in seconds (secondsAgo).
export interface HealthReport extends HealthChecksFound {
  secondsAgo: number;
}
