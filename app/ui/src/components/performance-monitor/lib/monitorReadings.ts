import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { PerformanceReading } from '@/lib/bridge';
import type { PageMeasures } from '@/lib/interfaces/PageMeasures';
import type { PageNow } from '@/lib/interfaces/PageNow';
import { PagePerformance } from '@/services/page-performance/pagePerformance';

// What the Performance page last read: the main process's readings, the oldest first;
// whether the main process failed to answer the latest read; what the page measured of
// itself (measures) and how it is now (page); and the time of the read, as
// performance.now() has it (now).
type Figures = { readings: PerformanceReading[]; unanswered: boolean; measures: PageMeasures; page: PageNow; now: number };

// The figures the Performance page shows, read every two seconds while it's open: what
// the main process measures (see PerformanceMonitor.main.ts), and what the page measures
// of itself (see PagePerformance). One MonitorReadings reads them for the page, made for
// it by useMonitorReadings.
export class MonitorReadings {
  // How often the page reads the figures, in ms.
  private static readonly INTERVAL_MS = 2_000;

  // How many of the main process's readings are kept for the CPU graphs: two minutes'
  // worth.
  static readonly HISTORY = 60;

  private readonly pagePerformance: PagePerformance;
  private figures: Figures;
  private readonly listeners = new Set<() => void>();

  private constructor(pagePerformance: PagePerformance) {
    this.pagePerformance = pagePerformance;
    this.figures = {
      readings: [],
      unanswered: false,
      measures: pagePerformance.measures(),
      page: PagePerformance.pageNow(),
      now: performance.now(),
    };
  }

  // The figures of the page that calls it, made once for it, read as it opens and every
  // two seconds until it closes, which draws the page again after each read.
  static useMonitorReadings() {
    const pagePerformance = PagePerformance.usePagePerformance();
    const made = useRef<MonitorReadings | null>(null);
    made.current ??= new MonitorReadings(pagePerformance);
    const readings = made.current;
    useSyncExternalStore(readings.subscribe, readings.snapshot);
    useEffect(() => readings.readEveryInterval(), [readings]);
    return readings;
  }

  // The main process's readings, the oldest first.
  readings() {
    return this.figures.readings;
  }

  // Whether the main process failed to answer the latest read.
  unanswered() {
    return this.figures.unanswered;
  }

  // What the page measured of itself (see PageMeasures).
  measures() {
    return this.figures.measures;
  }

  // How the page was at the latest read (see PageNow).
  page() {
    return this.figures.page;
  }

  // The time of the latest read, as performance.now() has it.
  now() {
    return this.figures.now;
  }

  // Forgets what the page measured, to measure it again from now.
  clear() {
    this.pagePerformance.clear();
    this.change({ measures: this.pagePerformance.measures(), now: performance.now() });
  }

  // Reads the figures now and every two seconds after, until the function this gives is
  // called, after which a read under way is passed over.
  private readEveryInterval() {
    let open = true;
    let timer: number | undefined;
    const read = async () => {
      const reading = await MonitorReadings.readMainProcess();
      if (!open) return;
      this.change({
        readings: reading ? [...this.figures.readings, reading].slice(-MonitorReadings.HISTORY) : this.figures.readings,
        unanswered: !reading,
        measures: this.pagePerformance.measures(),
        page: PagePerformance.pageNow(),
        now: performance.now(),
      });
      timer = setTimeout(read, MonitorReadings.INTERVAL_MS);
    };
    void read();
    return () => {
      open = false;
      clearTimeout(timer);
    };
  }

  // What the main process measures now, or undefined when it doesn't answer, as one that
  // started before this page's code was written can't.
  private static async readMainProcess(): Promise<PerformanceReading | undefined> {
    try {
      return await PagePerformance.mainMonitor()?.read();
    } catch {
      return undefined;
    }
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly snapshot = () => this.figures;

  private change(what: Partial<Figures>) {
    this.figures = { ...this.figures, ...what };
    for (const listener of this.listeners) listener();
  }
}
