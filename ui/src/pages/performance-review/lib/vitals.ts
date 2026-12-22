import { PerformanceStats } from '@/components/performance-monitor/performanceStats';
import { AppUsage } from './appUsage';
import type { Figures } from './interfaces/Figures';
import type { Verdict } from './interfaces/Verdict';
import type { Vital } from './interfaces/Vital';
import { PerformanceRatings } from './performanceRatings';

// The four figures option A leads with, each rated, and the line over them, worked out
// from the page's figures: how long keys take to show, how much of the time went on
// frames that held the page up, how late the main process runs, and how much of the
// computer the app takes.
export class Vitals {
  static of(figures: Figures): Vital[] {
    return [Vitals.typing(figures), Vitals.frames(figures), Vitals.mainProcess(figures), Vitals.resources(figures)];
  }

  // How the app is doing: as its worst figure rates, in a sentence about that figure, or
  // that all is well.
  static verdict(vitals: Vital[]): Verdict {
    const worst = vitals.toSorted((a, b) => PerformanceRatings.compare(a.rating, b.rating))[0];
    if (!worst || worst.rating === 'fine') return { rating: 'fine', text: 'The app is quick: each figure below is where it should be.' };
    return { rating: worst.rating, text: Vitals.sentence(worst) };
  }

  private static typing(figures: Figures): Vital {
    const { measures } = figures;
    const summary = PerformanceStats.keySummary(measures.keys, measures.interactions);
    const p95 = summary.p95 ?? 0;
    return {
      name: 'typing',
      label: 'Typing',
      figure: summary.p95 === null ? 'under 16 ms' : PerformanceStats.formatMs(p95),
      caption: `The slowest 1 in 20 of your ${PerformanceStats.formatCount(summary.keys)} keys took this long to show, or longer.`,
      value: p95,
      unit: 'ms',
      thresholds: PerformanceRatings.TYPING,
      rating: PerformanceRatings.rate(p95, PerformanceRatings.TYPING),
    };
  }

  private static frames(figures: Figures): Vital {
    const summary = PerformanceStats.frameSummary(figures.measures.frames, figures.measures.since, figures.now);
    return {
      name: 'frames',
      label: 'Smoothness',
      figure: PerformanceStats.formatPercent(summary.share),
      caption: `Of the time went on ${PerformanceStats.formatCount(summary.count)} frames over 50 ms, which kept keys and clicks waiting. The longest took ${PerformanceStats.formatMs(summary.longest)}.`,
      value: summary.share,
      unit: '%',
      thresholds: PerformanceRatings.FRAMES,
      rating: PerformanceRatings.rate(summary.share, PerformanceRatings.FRAMES),
    };
  }

  private static mainProcess(figures: Figures): Vital {
    const p99 = figures.readings.at(-1)?.main.delay?.p99 ?? 0;
    return {
      name: 'main',
      label: 'Main process',
      figure: PerformanceStats.formatMs(p99),
      caption: 'How late it ran its work over the last 2 s, for all but the slowest 1%. While it runs late, what the page asks of it waits.',
      value: p99,
      unit: 'ms',
      thresholds: PerformanceRatings.MAIN_PROCESS,
      rating: PerformanceRatings.rate(p99, PerformanceRatings.MAIN_PROCESS),
    };
  }

  // The app's share of the computer's CPU, on average over the readings the page keeps,
  // with the memory its processes hold now.
  private static resources(figures: Figures): Vital {
    const cpu = AppUsage.averageCpu(figures.readings);
    const memory = AppUsage.memoryNow(figures.readings);
    return {
      name: 'resources',
      label: 'CPU and memory',
      figure: PerformanceStats.formatPercent(cpu),
      caption: `Of the computer's CPU, on average over the last 2 min, and ${PerformanceStats.formatBytes(memory)} of memory now.`,
      value: cpu,
      unit: '%',
      thresholds: PerformanceRatings.CPU,
      rating: PerformanceRatings.rate(cpu, PerformanceRatings.CPU),
    };
  }

  // What a figure that's worth a look or a problem means, in a sentence.
  private static sentence(vital: Vital) {
    switch (vital.name) {
      case 'typing':
        return `Typing lags now and then: the slowest 1 in 20 keys took ${vital.figure} or more to show.`;
      case 'frames':
        return `The page stutters: ${vital.figure} of the time went on frames over 50 ms.`;
      case 'main':
        return `The main process runs late: up to ${vital.figure}, for all but its slowest 1% of work.`;
      case 'resources':
        return `The app is busy: it takes ${vital.figure} of the computer's CPU.`;
    }
  }
}
