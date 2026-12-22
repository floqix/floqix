import { AppUsage } from './appUsage';
import type { Figures } from './interfaces/Figures';
import type { TimeSpan } from './interfaces/TimeSpan';
import type { TimelineBucket } from './interfaces/TimelineBucket';

// Option D's timeline of the time since Clear: ten seconds to a bar, each with the
// slowest key pressed in it, the time slow frames took in it and the app's CPU, and where
// each falls on the chart, as shares of its width and height, from 0 to 1.
export class KeyTimeline {
  // How long a bar covers, in ms.
  static readonly BUCKET_MS = 10_000;

  // The time a bar of the keys reaches the top at, in ms: slower keys stop there.
  static readonly KEYS_CEILING_MS = 250;

  // The time slow frames took in ten seconds that fills their row, in ms.
  static readonly FRAMES_CEILING_MS = 1_500;

  // The share of the computer's CPU that fills the CPU's row, in percent.
  static readonly CPU_CEILING = 25;

  // The size of the CPU's row in its drawing's own units, which stretch to the row.
  static readonly CPU_WIDTH = 1_000;
  static readonly CPU_HEIGHT = 100;

  static bucketsOf(figures: Figures): TimelineBucket[] {
    const { since } = figures.measures;
    const count = Math.ceil((figures.now - since) / KeyTimeline.BUCKET_MS);
    return Array.from({ length: count }, (_, index) => KeyTimeline.bucket(figures, since + index * KeyTimeline.BUCKET_MS));
  }

  // Which of the buckets has the slowest key, to pick to start with.
  static slowestBucket(buckets: TimelineBucket[]) {
    const times = buckets.map((bucket) => bucket.slowest?.ms ?? 0);
    return times.indexOf(Math.max(...times));
  }

  // The app's CPU over the buckets, as the points of a line across the CPU's row, one at
  // the middle of each bucket, in the row's own units.
  static cpuLine(buckets: TimelineBucket[]) {
    return buckets
      .map((bucket, index) => {
        const x = ((index + 0.5) / buckets.length) * KeyTimeline.CPU_WIDTH;
        const y = KeyTimeline.CPU_HEIGHT * (1 - KeyTimeline.heightOf(bucket.cpu, KeyTimeline.CPU_CEILING));
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }

  // How far up its row a time or share reaches, from 0 to 1, against the row's ceiling.
  static heightOf(value: number, ceiling: number) {
    return Math.min(1, Math.max(0, value / ceiling));
  }

  // Where a span of time sits across the timeline, from Clear (since) to now, as the
  // shares of its width where it starts and how wide it is.
  static placeOf(span: TimeSpan, since: number, now: number) {
    const width = now - since;
    return { left: (span.from - since) / width, width: (Math.min(span.to, now) - span.from) / width };
  }

  private static bucket({ measures, readingsSinceClear, since }: Figures, from: number): TimelineBucket {
    const to = from + KeyTimeline.BUCKET_MS;
    const inside = (at: number) => at >= from && at < to;
    return {
      from,
      to,
      slowest: measures.interactions.filter((each) => each.kind === 'key' && inside(each.at)).toSorted((a, b) => b.ms - a.ms)[0],
      frameMs: measures.frames.filter((frame) => inside(frame.at)).reduce((sum, frame) => sum + frame.ms, 0),
      cpu: AppUsage.averageCpu(readingsSinceClear.filter((reading) => inside(reading.at - since))),
    };
  }
}
