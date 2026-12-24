import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import { SessionSimulation } from '@/pages/session-hardware-review/lib/session-simulation/sessionSimulation';

// How the demos write what things take from the machine, and when, in the Performance
// page's own words and units (see PerformanceStats).
export class LoadWords {
  // A share of the machine's CPU: '44%', '<1%'.
  static cpu(load: Load) {
    return PerformanceStats.formatPercent(load.cpu);
  }

  // The memory held: '2.1 GB', '96 MB'.
  static memory(load: Load) {
    return PerformanceStats.formatBytes(load.memory);
  }

  // One of the two (measure): '44%' or '2.1 GB'.
  static of(load: Load, measure: keyof Load) {
    return measure === 'cpu' ? LoadWords.cpu(load) : LoadWords.memory(load);
  }

  // The same, or a dash for what takes nothing, as it isn't running.
  static orDash(load: Load, measure: keyof Load) {
    return load.memory > 0 ? LoadWords.of(load, measure) : '–';
  }

  // How long something ran, in seconds: '38 s', '4 min 10 s'.
  static duration(seconds: number) {
    return PerformanceStats.formatSeconds(seconds);
  }

  // How long ago a reading so many back from the newest was: 'now', '38 s ago'.
  static ago(back: number) {
    return back === 0 ? 'now' : `${LoadWords.duration(back * SessionSimulation.STEP_SECONDS)} ago`;
  }

  // So many of a thing (noun): '1 command', '3 commands'.
  static counted(count: number, noun: string) {
    return `${count} ${noun}${count === 1 ? '' : noun.endsWith('s') ? 'es' : 's'}`;
  }
}
