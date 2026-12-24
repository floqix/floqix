import type { PerformanceReading } from './PerformanceReading.ts';
import type { ChannelTraffic } from './ChannelTraffic.ts';
import type { SessionHardwareReading } from './SessionHardwareReading.ts';

// What the main process measures of the app's speed, for the Performance page (see
// PerformanceMonitor.main.ts), and of what a session takes from the system, for its side
// panel's Performance tab (see ChatPerformance.main.ts). Not named performance, which the
// page has already.
export interface PerformanceMonitorBridge {
  // A reading as of now (see PerformanceReading).
  read(): Promise<PerformanceReading>;
  // What has passed between the page and the main process so far (see ChannelTraffic),
  // without the rest of a reading, which takes measuring.
  traffic(): Promise<ChannelTraffic[]>;
  // What the session whose ID is tabId takes as of now (see SessionHardwareReading), or
  // null when the system's processes couldn't be read.
  readSession(tabId: number): Promise<SessionHardwareReading | null>;
}
