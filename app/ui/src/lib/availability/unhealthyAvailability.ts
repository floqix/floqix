import { Availability } from './availability.ts';

// The app can reach it, but something there keeps Claude from working (see Availability).
export class UnhealthyAvailability extends Availability {
  readonly text = 'unhealthy';
  readonly words = 'Unhealthy';
  readonly dot = 'bg-destructive';
}
