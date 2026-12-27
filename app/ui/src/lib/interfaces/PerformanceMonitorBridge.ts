import type { BusEventsUpdate } from './BusEventsUpdate.ts';
import type { PerformanceReading } from './PerformanceReading.ts';
import type { ChannelTraffic } from './ChannelTraffic.ts';
import type { SessionUsageReading } from './SessionUsageReading.ts';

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
  // them, unless they're those whose revision is seen (see BusEventsUpdate).
  readBusEvents(limit: number, seen?: string): Promise<BusEventsUpdate>;
  // The usage of the session whose ID is tabId, as of now, when the system's processes
  // could be read (see SessionUsageReading).
  readSession(tabId: number): Promise<SessionUsageReading>;
}
