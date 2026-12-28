import { Availability } from './availability.ts';

// The app can reach it, which is all it knows, as the host server there is from before the
// health checks (see Availability).
export class ConnectedAvailability extends Availability {
  readonly text = 'connected';
  readonly words = 'Connected';
  readonly dot = 'bg-status-quiet';
}
