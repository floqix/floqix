import { PerformanceStats } from '@/components/performance-monitor/performanceStats';
import type { PerformanceReading } from '@/lib/interfaces/PerformanceReading';

// What the app's processes take of the computer, over a run of the main process's
// readings: their CPU on average, and the memory they hold at the latest.
export class AppUsage {
  // The app's share of the computer's CPU, in percent, on average over the readings.
  static averageCpu(readings: PerformanceReading[]) {
    const shares = readings.map((reading) => PerformanceStats.appCpu(reading.processes, reading.computer.cores));
    return shares.reduce((sum, share) => sum + share, 0) / Math.max(1, shares.length);
  }

  // The memory the app's processes hold at the latest of the readings, in bytes.
  static memoryNow(readings: PerformanceReading[]) {
    return (readings.at(-1)?.processes ?? []).reduce((sum, process) => sum + process.memory, 0);
  }
}
