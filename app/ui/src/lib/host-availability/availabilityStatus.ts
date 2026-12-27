import type { Availability } from '../availability/availability.ts';
import { Availabilities } from '../availability/availabilities.ts';

// Works out how a host is from what the app knows of it, for every page that shows it, in the
// one word that the app shows of it (see Availability). Its tests run it in Node, which finds
// our files by their paths, with .ts.
export class AvailabilityStatus {
  // Of a container or an SSH host: from how the app's connection to it is (connection, see
  // HostStatuses.statusOf), how it says it is (health, see HostHealth.status), once it has, and
  // whether Claude is installed and signed in there (canWork), which is all there is to go by
  // where the host server can't say.
  static of(connection: string, canWork: boolean, health?: string): Availability {
    if (connection === 'connecting' || connection === 'offline') return Availabilities.of(connection);
    if (health === 'unknown') return canWork ? Availabilities.CONNECTED : Availabilities.UNHEALTHY;
    return health === 'healthy' || health === 'unhealthy' ? Availabilities.of(health) : Availabilities.CHECKING;
  }

  // Of the local machine, from how it says it is (health), once it has. The app runs the host
  // server there itself, so there's no connection to it to speak of.
  static ofLocalMachine(health?: string): Availability {
    return health === 'offline' ? Availabilities.OFFLINE : AvailabilityStatus.of('connected', true, health);
  }
}
