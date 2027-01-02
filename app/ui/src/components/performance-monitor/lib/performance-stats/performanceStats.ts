// The figures the Performance page shows, worked out from what the page and the main
// process measured (see src/services/page-performance/pagePerformance.ts and
// PerformanceReading in src/lib/bridge.ts), but for its table of processes (see
// ProcessRows). Nothing here reads the page, so its test runs it in Node, which doesn't
// know the @/ alias, so it imports by path, and takes what pagePerformance.ts measures by
// the fields it reads (see TimedInteraction, Frame and Render below), as that file needs
// the page's types, which Node's checks don't have.
import type { ChannelTraffic } from '../../../../lib/bridge.ts';
import type { GpuFeatureStatus } from '../../../../lib/interfaces/GpuFeatureStatus.ts';
import type { TimedInteraction } from './interfaces/TimedInteraction.ts';
import type { Frame } from './interfaces/Frame.ts';
import type { Render } from './interfaces/Render.ts';
import type { KeySummary } from './interfaces/KeySummary.ts';
import type { ChannelRow } from '../interfaces/ChannelRow.ts';
import type { ScriptSummary } from '../interfaces/ScriptSummary.ts';
import { ScriptTotal } from './scriptTotal.ts';

export class PerformanceStats {
  // How long a key takes to show before it feels slow, and slower, in ms: under 50ms
  // typing feels immediate, and from 100ms and 200ms the lag is plain to see.
  static readonly KEY_THRESHOLDS_MS = [50, 100, 200];

  // How long the keys pressed (keys, in all) took to show, from the slow interactions
  // measured (slow; see KeySummary).
  static keySummary(keys: number, slow: TimedInteraction[]): KeySummary {
    const thresholds = PerformanceStats.KEY_THRESHOLDS_MS;
    const times = slow.filter((each) => each.kind === 'key').map((each) => each.ms);
    // Keys pressed before the count could start, or not counted, can't be fewer than
    // those measured.
    const all = Math.max(keys, times.length);
    const [first, ...rest] = thresholds;
    const counts = [all - times.filter((ms) => ms >= first).length];
    rest.forEach((threshold, index) => {
      const from = thresholds[index];
      counts.push(times.filter((ms) => ms >= from && ms < threshold).length);
    });
    counts.push(times.filter((ms) => ms >= thresholds[thresholds.length - 1]).length);
    const slowFirst = times.toSorted((a, b) => b - a);
    return {
      keys: all,
      counts,
      slowest: slowFirst[0] ?? 0,
      median: PerformanceStats.percentile(slowFirst, all, 0.5),
      p95: PerformanceStats.percentile(slowFirst, all, 0.95),
    };
  }

  // What the time of interactions went on, on average (see TimedInteraction): how many
  // there were, and their time in all, their input delay, processing duration and
  // presentation delay, in ms.
  static averageTimes(list: TimedInteraction[]) {
    const average = (pick: (each: TimedInteraction) => number) =>
      list.length ? list.reduce((sum, each) => sum + pick(each), 0) / list.length : 0;
    return {
      count: list.length,
      ms: average((each) => each.ms),
      inputDelay: average((each) => each.inputDelay),
      processingDuration: average((each) => each.processingDuration),
      presentationDelay: average((each) => each.presentationDelay),
    };
  }

  // The long animation frames, in sum, over the time from since to now (performance.now()
  // times): how many, their time in all and the longest's, in ms, and the share of the
  // time they took, in percent.
  static frameSummary(frames: Frame[], since: number, now: number) {
    const ms = frames.reduce((sum, frame) => sum + frame.ms, 0);
    return {
      count: frames.length,
      ms,
      longest: frames.reduce((longest, frame) => Math.max(longest, frame.ms), 0),
      share: now > since ? (100 * ms) / (now - since) : 0,
    };
  }

  // The code that ran in long animation frames, the longest in all first: each function
  // (source, its name fn in its file), what called it the most (invoker), its time in
  // all, the number of frames it ran in, and its time on style and layout it forced, in
  // ms.
  static topScripts(frames: Frame[]): ScriptSummary[] {
    const bySource = new Map<string, ScriptTotal>();
    for (const frame of frames) {
      for (const script of frame.scripts) {
        const source = ScriptTotal.sourceOf(script);
        const total = bySource.get(source) ?? new ScriptTotal(script);
        total.record(script, frame);
        bySource.set(source, total);
      }
    }
    return [...bySource.values()].map((total) => total.summary()).sort((a, b) => b.ms - a.ms);
  }

  // The parts of the app that rendered from one time to another (performance.now()
  // times), the longest in all first: each part's id, how many times and its time in all.
  static rendersBetween(renders: Render[], from: number, to: number) {
    const byPart = Map.groupBy(
      renders.filter((render) => render.at >= from && render.at <= to),
      (render) => render.id,
    );
    return [...byPart]
      .map(([id, partRenders]) => ({ id, count: partRenders.length, ms: partRenders.reduce((sum, render) => sum + render.ms, 0) }))
      .sort((a, b) => b.ms - a.ms);
  }

  // The code that ran in the long animation frames that overlap the time from one time to
  // another, the longest first (see topScripts).
  static scriptsBetween(frames: Frame[], from: number, to: number) {
    return PerformanceStats.topScripts(frames.filter((frame) => frame.at <= to && frame.at + frame.ms >= from));
  }

  // The channels' messages (see ChannelRow), from the traffic at a starting point (start),
  // in the reading before (previous) and in the latest (latest), seconds apart, the
  // busiest first, without those that had none since the start.
  static channelRows(start: ChannelTraffic[], previous: ChannelTraffic[], latest: ChannelTraffic[], seconds: number): ChannelRow[] {
    const key = (each: ChannelTraffic) => `${each.direction} ${each.channel}`;
    const startBy = new Map(start.map((each) => [key(each), each]));
    const previousBy = new Map(previous.map((each) => [key(each), each]));
    return latest
      .map((each) => {
        const from = startBy.get(key(each));
        const before = previousBy.get(key(each));
        const count = each.count - (from?.count ?? 0);
        return {
          channel: each.channel,
          direction: each.direction,
          perSecond: seconds > 0 ? (each.count - (before?.count ?? 0)) / seconds : 0,
          count,
          busyMs: count > 0 ? (each.busyMs - (from?.busyMs ?? 0)) / count : 0,
          answerMs: count > 0 ? (each.answerMs - (from?.answerMs ?? 0)) / count : 0,
        };
      })
      .filter((row) => row.count > 0)
      .sort((a, b) => b.perSecond - a.perSecond || b.count - a.count);
  }

  // Whether the GPU renders the page, from Chromium's word for each GPU feature (see
  // PerformanceReading in src/lib/bridge.ts): undefined when it does, or the features rendered
  // in software or not at all, such as ['gpu_compositing'].
  static softwareRendering(gpu: GpuFeatureStatus, hardwareAcceleration: boolean) {
    const features = ['gpu_compositing', 'rasterization'].filter((feature) => !gpu[feature]?.startsWith('enabled'));
    if (!hardwareAcceleration && features.length === 0) return ['hardware acceleration'];
    return features.length ? features : undefined;
  }

  // A key at a percentile (0.5 for the middle) of keys in all, from the slow ones' times
  // sorted slowest first, or undefined where it's one of those too quick to be measured.
  private static percentile(slowFirst: number[], keys: number, share: number) {
    const fromTop = Math.floor((1 - share) * keys);
    return fromTop < slowFirst.length ? slowFirst[fromTop] : undefined;
  }
}
