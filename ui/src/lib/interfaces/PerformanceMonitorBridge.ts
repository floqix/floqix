import type { PerformanceReading } from './PerformanceReading.ts';
import type { ChannelTraffic } from './ChannelTraffic.ts';

// What the main process measures of the app's speed, for the Performance page (see
// PerformanceMonitor.main.ts). Not named performance, which the page has already.
export interface PerformanceMonitorBridge {
  // A reading as of now (see PerformanceReading).
  read(): Promise<PerformanceReading>;
  // What has passed between the page and the main process so far (see ChannelTraffic),
  // without the rest of a reading, which takes measuring.
  traffic(): Promise<ChannelTraffic[]>;
}
