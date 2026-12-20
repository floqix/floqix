import { useEffect, useState } from 'react';
import type { PerformanceReading } from '@/lib/bridge';
import { PagePerformance } from '@/lib/pagePerformance';

// The figures the Performance page shows, read every two seconds while it's open: what
// the main process measures (see PerformanceMonitor.main.ts), and what the page measures
// of itself (see PagePerformance).
export class MonitorReadings {
  // How often the page reads the figures, in ms.
  private static readonly INTERVAL_MS = 2_000;

  // How many of the main process's readings are kept for the CPU graphs: two minutes'
  // worth.
  static readonly HISTORY = 60;

  // The figures, for the page that calls it, read as it opens and every two seconds until
  // it closes: the main process's readings (readings), the oldest first; whether the main
  // process failed to answer the latest read (unanswered); what the page measured of
  // itself (measures) and how it is now (page); the time of the latest read, as
  // performance.now() has it (now); and clear, which measures the page again from now.
  static useMonitorReadings() {
    const pagePerformance = PagePerformance.usePagePerformance();
    const [readings, setReadings] = useState<PerformanceReading[]>([]);
    const [unanswered, setUnanswered] = useState(false);
    const [measures, setMeasures] = useState(() => pagePerformance.measures());
    const [page, setPage] = useState(PagePerformance.pageNow);
    const [now, setNow] = useState(() => performance.now());

    useEffect(() => {
      let open = true;
      let timer: ReturnType<typeof setTimeout> | undefined;
      async function read() {
        const reading = await MonitorReadings.readMainProcess();
        if (!open) return;
        if (reading) setReadings((list) => [...list, reading].slice(-MonitorReadings.HISTORY));
        setUnanswered(!reading);
        setMeasures(pagePerformance.measures());
        setPage(PagePerformance.pageNow());
        setNow(performance.now());
        timer = setTimeout(read, MonitorReadings.INTERVAL_MS);
      }
      read();
      return () => {
        open = false;
        clearTimeout(timer);
      };
    }, [pagePerformance]);

    function clear() {
      pagePerformance.clear();
      setMeasures(pagePerformance.measures());
      setNow(performance.now());
    }

    return { readings, unanswered, measures, page, now, clear };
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
}
