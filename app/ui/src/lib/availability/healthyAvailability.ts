import { Availability } from './availability.ts';

// Every health check passed there, so a session would work (see Availability).
export class HealthyAvailability extends Availability {
  readonly text = 'healthy';
  readonly words = 'Healthy';
  readonly dot = 'bg-success';
}
