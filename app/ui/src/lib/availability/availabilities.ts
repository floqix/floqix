import type { Availability } from './availability.ts';
import { CheckingAvailability } from './checkingAvailability.ts';
import { ConnectedAvailability } from './connectedAvailability.ts';
import { ConnectingAvailability } from './connectingAvailability.ts';
import { HealthyAvailability } from './healthyAvailability.ts';
import { OfflineAvailability } from './offlineAvailability.ts';
import { UnhealthyAvailability } from './unhealthyAvailability.ts';

// Every way a host can be, in the one word the app shows of it (see Availability), and the one
// that what the app knows of a host, as text, is. Node runs it too, for the tests, and finds
// our files by their paths, with .ts.
export class Availabilities {
  static readonly HEALTHY = new HealthyAvailability();
  static readonly UNHEALTHY = new UnhealthyAvailability();
  static readonly CONNECTED = new ConnectedAvailability();
  static readonly CHECKING = new CheckingAvailability();
  static readonly CONNECTING = new ConnectingAvailability();
  static readonly OFFLINE = new OfflineAvailability();
  static readonly ALL: readonly Availability[] = [
    Availabilities.HEALTHY,
    Availabilities.UNHEALTHY,
    Availabilities.CONNECTED,
    Availabilities.CHECKING,
    Availabilities.CONNECTING,
    Availabilities.OFFLINE,
  ];

  // The one whose text is text, or checking for text that's none of theirs, as the app can't
  // tell then.
  static of(text: string) {
    return Availabilities.ALL.find((availability) => availability.text === text) ?? Availabilities.CHECKING;
  }
}
