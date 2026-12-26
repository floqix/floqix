import type { BusEventsReading } from './BusEventsReading.ts';
import type { PerformanceReading } from './PerformanceReading.ts';
import type { ChannelTraffic } from './ChannelTraffic.ts';
import type { SessionResourceUsage } from './SessionResourceUsage.ts';

// What the main process measures of the app's speed, for the Performance page (see
// PerformanceMonitor.main.ts), and of a session's CPU and memory usage, for its side
// panel's Performance tab (see ChatPerformance.main.ts). Not named performance, which the
// page has already.
export interface PerformanceMonitorBridge {
  // A reading as of now (see PerformanceReading).
  read(): Promise<PerformanceReading>;
  // What has passed between the page and the main process so far (see ChannelTraffic),
  // without the rest of a reading, which takes measuring.
  traffic(): Promise<ChannelTraffic[]>;
  // The newest events that the event buses of the app and its hosts have received, up to limit of
  // them (see BusEventsReading), or null when they're those whose revision is seen.
  readBusEvents(limit: number, seen?: string): Promise<BusEventsReading | null>;
  // The usage of the session whose ID is tabId, as of now (see SessionResourceUsage), or
  // null when the system's processes couldn't be read.
  readSession(tabId: number): Promise<SessionResourceUsage | null>;
}
