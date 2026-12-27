import type { AvailabilityLook } from './AvailabilityLook.ts';

// How each of a host's statuses reads (see Availability and AvailabilityWords).
export interface LookByAvailability {
  healthy: AvailabilityLook;
  unhealthy: AvailabilityLook;
  connected: AvailabilityLook;
  checking: AvailabilityLook;
  connecting: AvailabilityLook;
  offline: AvailabilityLook;
}
