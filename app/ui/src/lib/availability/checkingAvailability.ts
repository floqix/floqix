import { Availability } from './availability.ts';

// The app has just reached it, and its health checks haven't run yet (see Availability).
export class CheckingAvailability extends Availability {
  readonly text = 'checking';
  readonly words = 'Checking';
  readonly dot = 'bg-status-quiet';
}
