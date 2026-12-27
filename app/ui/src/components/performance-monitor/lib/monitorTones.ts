// How the Performance page rates its figures. Nothing here reads the page, so its test
// runs it in Node, which doesn't know the @/ alias, so it imports by path (see
// performanceStats.ts).
import type { PageMeasures } from '../../../lib/interfaces/PageMeasures.ts';
import type { PageNow } from '../../../lib/interfaces/PageNow.ts';
import type { PerformanceReading } from '../../../lib/interfaces/PerformanceReading.ts';
import { PerformanceStats } from './performance-stats/performanceStats.ts';
import { BadTone } from './tone/badTone.ts';
import { NormalTone } from './tone/normalTone.ts';
import type { Tone } from './tone/tone.ts';
import { WarnTone } from './tone/warnTone.ts';

// How each figure on the Performance page reads (see Tone), by the thresholds the page
// colours it by, and how each of the page's tabs reads, by the worst of the figures it
// leads with, which the tab marks (see MonitorTab).
export class MonitorTones {
  // How many DOM elements make a page heavy to style and lay out: the browser works out
  // each one's style again when something that may affect it changes.
  private static readonly MANY_ELEMENTS = 50_000;

  // How a figure reads: as it should be, worth a look, or the likely cause of a slow app
  // (see Tone), one of each, for the page to tell them apart by.
  static readonly NORMAL = new NormalTone();
  static readonly WARN = new WarnTone();
  static readonly BAD = new BadTone();

  // How long a key or a click took to show, in ms, or undefined when it was too quick to be
  // measured: fine under 50ms, worth a look under 100ms, and the lag you feel from there
  // (see PerformanceStats.KEY_THRESHOLDS_MS).
  static keyTime(ms?: number): Tone {
    const [quick, slow] = PerformanceStats.KEY_THRESHOLDS_MS;
    if (ms === undefined || ms < quick) return MonitorTones.NORMAL;
    return ms < slow ? MonitorTones.WARN : MonitorTones.BAD;
  }

  // The share of the time that went on long animation frames, those over 50ms, in
  // percent: from 10% the page stutters, and from 25% it's busy for much of what you do.
  static longFrameShare(share: number): Tone {
    if (share >= 25) return MonitorTones.BAD;
    return share >= 10 ? MonitorTones.WARN : MonitorTones.NORMAL;
  }

  // How late the main process's event loop ran its work, at the 99th percentile, in ms: a
  // frame's time, 16ms, is worth a look, and from 50ms a key that waits on the main
  // process shows late.
  static eventLoopDelay(ms: number): Tone {
    if (ms >= 50) return MonitorTones.BAD;
    return ms >= 16 ? MonitorTones.WARN : MonitorTones.NORMAL;
  }

  // How many DOM elements the page has, every chat's included.
  static elements(count: number): Tone {
    return count >= MonitorTones.MANY_ELEMENTS ? MonitorTones.WARN : MonitorTones.NORMAL;
  }

  // Where the page comes from: Vite's dev server (devServer) runs React's development
  // build, which checks and times every render, so it's slower than the built app.
  static pageFrom(devServer: boolean): Tone {
    return devServer ? MonitorTones.WARN : MonitorTones.NORMAL;
  }

  // Whether DevTools are open, which slows the page.
  static devTools(open: boolean): Tone {
    return open ? MonitorTones.WARN : MonitorTones.NORMAL;
  }

  // What of the page is rendered in software (software, see
  // PerformanceStats.softwareRendering), or undefined when the GPU renders it all: without
  // the GPU, the CPU draws every frame.
  static hardwareAcceleration(software?: string[]): Tone {
    return software ? MonitorTones.BAD : MonitorTones.NORMAL;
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
  static processes(latest?: PerformanceReading): Tone {
    const delay = latest?.main.delay;
    return delay ? MonitorTones.eventLoopDelay(delay.p99) : MonitorTones.NORMAL;
  }

  // The Setup tab: how the app runs, at the latest reading (latest), once there is one,
  // and how many DOM elements the page has (page).
  static setup(page: PageNow, latest?: PerformanceReading): Tone {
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
    return tones.reduce((worst, tone) => (tone.rank > worst.rank ? tone : worst), MonitorTones.NORMAL);
  }
}
