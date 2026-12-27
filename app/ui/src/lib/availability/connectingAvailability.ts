import { Availability } from './availability.ts';

// The app tries to reach it because you asked (see Availability).
export class ConnectingAvailability extends Availability {
  readonly text = 'connecting';
  readonly words = 'Connecting';
  readonly dot = 'bg-status-quiet';
}
