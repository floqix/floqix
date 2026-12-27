import type { Availability } from './availabilityStatus.ts';

// How a host's status reads wherever the app shows it, such as on the Hosts page and the
// Projects page: its word, with the colour of the dot before it, green while every check passes
// there, red while something is wrong, and grey while the app can't tell. The class names are
// written out in full, for Tailwind to find.
export class AvailabilityWords {
  static readonly OF: Record<Availability, { words: string; dot: string }> = {
    healthy: { words: 'Healthy', dot: 'bg-success' },
    unhealthy: { words: 'Unhealthy', dot: 'bg-destructive' },
    connected: { words: 'Connected', dot: 'bg-status-quiet' },
    checking: { words: 'Checking', dot: 'bg-status-quiet' },
    connecting: { words: 'Connecting', dot: 'bg-status-quiet' },
    offline: { words: 'Offline', dot: 'bg-destructive' },
  };
}
