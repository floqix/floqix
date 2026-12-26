import type { HostHealthStatus, HostStatus } from '../bridge.ts';

// How a host is, the local machine too, in the one word that the app shows of it:
// - 'healthy': every health check passed there, so a session would work.
// - 'unhealthy': the app can reach it, but something there keeps Claude from working.
// - 'connected': the app can reach it, which is all it knows, as the host server there is from
//   before the health checks.
// - 'checking': the app has just reached it, and its health checks haven't run yet.
// - 'connecting': the app tries to reach it because you asked.
// - 'offline': the app can't reach it.
export type Availability = 'healthy' | 'unhealthy' | 'connected' | 'checking' | 'connecting' | 'offline';

// Works out how a host is from what the app knows of it, for every page that shows it. Its
// tests run it in Node, which finds our files by their paths, with .ts.
export class AvailabilityStatus {
  // Of a container or an SSH host: from how the app's connection to it is (connection), how it
  // says it is (health), once it has, and whether Claude is installed and signed in there
  // (canWork), which is all there is to go by where the host server can't say.
  static of(connection: HostStatus, health: HostHealthStatus | undefined, canWork: boolean): Availability {
    if (connection !== 'connected') return connection;
    if (health === 'unknown') return canWork ? 'connected' : 'unhealthy';
    return health === 'healthy' || health === 'unhealthy' ? health : 'checking';
  }

  // Of the local machine, from how it says it is (health), once it has. The app runs the host
  // server there itself, so there's no connection to it to speak of.
  static ofLocalMachine(health: HostHealthStatus | undefined): Availability {
    return health === 'offline' ? health : AvailabilityStatus.of('connected', health, true);
  }
}
