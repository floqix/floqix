import type { HostStatus } from '../bridge.ts';

// The one status that says whether Claude can work on a host, as the user asked: offline
// whatever keeps it from that, and not only while the app can't reach the host. Its tests run it
// in Node, which finds our files by their paths, with .ts.
export class AvailabilityStatus {
  // From how the app's connection to the host is (connection), and whether Claude is installed
  // and signed in there (canWork).
  static of(connection: HostStatus, canWork: boolean): HostStatus {
    return connection === 'connected' && !canWork ? 'offline' : connection;
  }
}
