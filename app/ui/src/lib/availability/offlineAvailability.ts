import { Availability } from './availability.ts';

// The app can't reach it (see Availability).
export class OfflineAvailability extends Availability {
  readonly text = 'offline';
  readonly words = 'Offline';
  readonly dot = 'bg-destructive';
}
