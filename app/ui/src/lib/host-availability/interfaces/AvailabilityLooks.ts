import type { AvailabilityLook } from './AvailabilityLook.ts';

// How each status of a host reads, by the status (see Availability in availabilityStatus.ts,
// and AvailabilityWords).
export interface AvailabilityLooks {
  healthy: AvailabilityLook;
  unhealthy: AvailabilityLook;
  connected: AvailabilityLook;
  checking: AvailabilityLook;
  connecting: AvailabilityLook;
  offline: AvailabilityLook;
}
