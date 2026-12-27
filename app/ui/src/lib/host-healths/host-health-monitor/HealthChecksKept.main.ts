import type { HealthChecksFound } from '../../../../../host/src/interfaces/HealthChecksFound.ts';

// What a host's health checks found, as the host last said since the app connected to it
// (see HealthChecksFound), with when they ran, as a Date.now() time (checkedAt), as
// HostHealthMonitor keeps it.
export interface HealthChecksKept extends HealthChecksFound {
  checkedAt: number;
}
