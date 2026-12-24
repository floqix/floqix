// How the Performance page rates its figures. Nothing here reads the page, so its test
// runs it in Node, which doesn't know the @/ alias, so it imports by path (see
// performanceStats.ts).
import type { PageMeasures } from '../../../lib/interfaces/PageMeasures.ts';
import type { PageNow } from '../../../lib/interfaces/PageNow.ts';
import type { PerformanceReading } from '../../../lib/interfaces/PerformanceReading.ts';
import { PerformanceStats } from './performance-stats/performanceStats.ts';

// How a figure on the Performance page reads: as it should be (normal), worth a look
// (warn) or the likely cause of a slow app (bad).
export type Tone = 'normal' | 'warn' | 'bad';

// How each figure on the Performance page reads (see Tone), by the thresholds the page
// colours it by, and how each of the page's tabs reads, by the worst of the figures it
// leads with, which the tab marks (see MonitorTab).
export class MonitorTones {
  // How many DOM elements make a page heavy to style and lay out: the browser works out
  // each one's style again when something that may affect it changes.
  private static readonly MANY_ELEMENTS = 50_000;

  // The tones from the best to the worst.
  private static readonly ORDER: Tone[] = ['normal', 'warn', 'bad'];

  // How long a key or a click took to show, in ms, or null when it was too quick to be
  // measured: fine under 50ms, worth a look under 100ms, and the lag you feel from there
  // (see PerformanceStats.KEY_THRESHOLDS_MS).
  static keyTime(ms: number | null): Tone {
    const [quick, slow] = PerformanceStats.KEY_THRESHOLDS_MS;
    if (ms === null || ms < quick) return 'normal';
    return ms < slow ? 'warn' : 'bad';
  }

  // The share of the time that went on long animation frames, those over 50ms, in
  // percent: from 10% the page stutters, and from 25% it's busy for much of what you do.
  static longFrameShare(share: number): Tone {
    if (share >= 25) return 'bad';
    return share >= 10 ? 'warn' : 'normal';
  }

  // How late the main process's event loop ran its work, at the 99th percentile, in ms: a
  // frame's time, 16ms, is worth a look, and from 50ms a key that waits on the main
  // process shows late.
  static eventLoopDelay(ms: number): Tone {
    if (ms >= 50) return 'bad';
    return ms >= 16 ? 'warn' : 'normal';
  }

  // How many DOM elements the page has, every chat's included.
  static elements(count: number): Tone {
    return count >= MonitorTones.MANY_ELEMENTS ? 'warn' : 'normal';
  }

  // Where the page comes from: Vite's dev server (devServer) runs React's development
  // build, which checks and times every render, so it's slower than the built app.
  static pageFrom(devServer: boolean): Tone {
    return devServer ? 'warn' : 'normal';
  }

  // Whether DevTools are open, which slows the page.
  static devTools(open: boolean): Tone {
    return open ? 'warn' : 'normal';
  }

  // What of the page is rendered in software (software, see
  // PerformanceStats.softwareRendering), or null when the GPU renders it all: without the
  // GPU, the CPU draws every frame.
  static hardwareAcceleration(software: string[] | null): Tone {
    return software ? 'bad' : 'normal';
  }

  // The Responsiveness tab: the 95th percentile of how long the keys took to show, and
  // the time in long animation frames, since the page loaded or was cleared (measures) up
  // to now, a performance.now() time.
  static responsiveness(measures: PageMeasures, now: number): Tone {
    const keys = PerformanceStats.keySummary(measures.keys, measures.interactions);
    const frames = PerformanceStats.frameSummary(measures.frames, measures.since, now);
    return MonitorTones.worst([MonitorTones.keyTime(keys.p95), MonitorTones.longFrameShare(frames.share)]);
  }

  // The Processes tab: how late the main process runs, at the latest reading (latest),
  // once there is one that says.
  static processes(latest: PerformanceReading | undefined): Tone {
    const delay = latest?.main.delay;
    return delay ? MonitorTones.eventLoopDelay(delay.p99) : 'normal';
  }

  // The Setup tab: how the app runs, at the latest reading (latest), once there is one,
  // and how many DOM elements the page has (page).
  static setup(latest: PerformanceReading | undefined, page: PageNow): Tone {
    const tones = [MonitorTones.elements(page.elements)];
    if (latest) {
      const { setup } = latest;
      const software = PerformanceStats.softwareRendering(setup.gpu, setup.hardwareAcceleration);
      tones.push(MonitorTones.pageFrom(setup.devServer), MonitorTones.devTools(setup.devTools), MonitorTones.hardwareAcceleration(software));
    }
    return MonitorTones.worst(tones);
  }

  // The worst of some tones, or normal when there are none.
  static worst(tones: Tone[]): Tone {
    return MonitorTones.ORDER[Math.max(0, ...tones.map((tone) => MonitorTones.ORDER.indexOf(tone)))];
  }
}
