import type { HealthFindings } from '../../../../../host/src/protocol/interfaces/HealthFindings.ts';

// What a host's health checks found, as it last said since the app connected to it (see
// HostHealthMonitor), with when they ran, as a Date.now() time (checkedAt).
export interface CheckedHealth extends HealthFindings {
  checkedAt: number;
}
