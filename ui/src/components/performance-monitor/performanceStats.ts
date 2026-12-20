// The figures the Performance page shows, worked out from what the page and the main
// process measured (see src/lib/pagePerformance.ts and PerformanceReading in
// src/lib/bridge.ts), and how it writes them. Nothing here reads the page, so its test
// runs it in Node, which doesn't know the @/ alias, so it imports by path, and takes
// what pagePerformance.ts measures by the fields it reads (see Timed, Frame and Render
// below), as that file needs the page's types, which Node's checks don't have.
import type { ChannelTraffic, ProcessReading, Tab } from '../../lib/bridge.ts';
import type { Timed } from './lib/interfaces/Timed.ts';
import type { Frame } from './lib/interfaces/Frame.ts';
import type { Render } from './lib/interfaces/Render.ts';
import type { KeySummary } from './lib/interfaces/KeySummary.ts';
import type { ChannelRow } from './lib/interfaces/ChannelRow.ts';

export class PerformanceStats {
  // How long a key takes to show before it feels slow, and slower, in ms: under 50ms
  // typing feels immediate, and from 100ms and 200ms the lag is plain to see.
  static readonly KEY_STEPS = [50, 100, 200];

  // What each part of a chat that React's Profilers time is called (see recordRender in
  // src/lib/pagePerformance.ts, and its ids in CentrePanel and ClaudeInput).
  private static readonly CHAT_PARTS: Record<string, string> = { chat: 'whole chat', conversation: 'conversation', 'text-box': 'text box' };

  // The longest a tab's name runs in the page's tables, in characters.
  private static readonly NAME_LENGTH = 32;

  // How long the keys pressed (keys, in all) took to show, from the slow interactions
  // measured (slow; see KeySummary).
  static keySummary(keys: number, slow: Timed[]): KeySummary {
    const steps = PerformanceStats.KEY_STEPS;
    const times = slow.filter((each) => each.kind === 'key').map((each) => each.ms);
    // Keys pressed before the count could start, or not counted, can't be fewer than
    // those measured.
    const all = Math.max(keys, times.length);
    const [first, ...rest] = steps;
    const counts = [all - times.filter((ms) => ms >= first).length];
    rest.forEach((step, index) => {
      const from = steps[index];
      counts.push(times.filter((ms) => ms >= from && ms < step).length);
    });
    counts.push(times.filter((ms) => ms >= steps[steps.length - 1]).length);
    const slowFirst = times.toSorted((a, b) => b - a);
    return {
      keys: all,
      counts,
      slowest: slowFirst[0] ?? 0,
      median: PerformanceStats.percentile(slowFirst, all, 0.5),
      p95: PerformanceStats.percentile(slowFirst, all, 0.95),
    };
  }

  // What the time of interactions went on, on average (see Timed): how many there
  // were, and their time in all, waiting, handling and drawing, in ms.
  static averageTimes(list: Timed[]) {
    const average = (pick: (each: Timed) => number) =>
      list.length ? list.reduce((sum, each) => sum + pick(each), 0) / list.length : 0;
    return {
      count: list.length,
      ms: average((each) => each.ms),
      waiting: average((each) => each.waiting),
      handling: average((each) => each.handling),
      drawing: average((each) => each.drawing),
    };
  }

  // The slow frames, in sum, over the time from since to now (performance.now() times):
  // how many, their time in all and the longest's, in ms, and the share of the time they
  // took, in percent.
  static frameSummary(frames: Frame[], since: number, now: number) {
    const ms = frames.reduce((sum, frame) => sum + frame.ms, 0);
    return {
      count: frames.length,
      ms,
      longest: frames.reduce((longest, frame) => Math.max(longest, frame.ms), 0),
      share: now > since ? (100 * ms) / (now - since) : 0,
    };
  }

  // The code that ran in slow frames, the longest in all first: each function (source,
  // its name fn in its file), what called it the most (invoker), its time in all, the
  // number of frames it ran in, and its time spent working out style and layout it
  // forced, in ms.
  static topScripts(frames: Frame[]) {
    const bySource = new Map<
      string,
      { source: string; fn: string; file: string; invokers: Map<string, number>; ms: number; frames: number; forcedLayout: number }
    >();
    for (const frame of frames) {
      const seen = new Set<string>();
      for (const script of frame.scripts) {
        const kept = bySource.get(script.source) ?? {
          source: script.source,
          fn: script.fn,
          file: script.file,
          invokers: new Map(),
          ms: 0,
          frames: 0,
          forcedLayout: 0,
        };
        kept.ms += script.ms;
        kept.forcedLayout += script.forcedLayout;
        kept.invokers.set(script.invoker, (kept.invokers.get(script.invoker) ?? 0) + script.ms);
        if (!seen.has(script.source)) kept.frames += 1;
        seen.add(script.source);
        bySource.set(script.source, kept);
      }
    }
    return [...bySource.values()]
      .map(({ invokers, ...kept }) => ({
        ...kept,
        invoker: [...invokers].reduce((most, each) => (each[1] > most[1] ? each : most), ['', -1])[0],
      }))
      .sort((a, b) => b.ms - a.ms);
  }

  // The parts of the app that rendered from one time to another (performance.now()
  // times), the longest in all first: each part's id, how many times and its time in all.
  static rendersBetween(renders: Render[], from: number, to: number) {
    const byPart = new Map<string, { id: string; count: number; ms: number }>();
    for (const render of renders) {
      if (render.at < from || render.at > to) continue;
      const kept = byPart.get(render.id) ?? { id: render.id, count: 0, ms: 0 };
      kept.count += 1;
      kept.ms += render.ms;
      byPart.set(render.id, kept);
    }
    return [...byPart.values()].sort((a, b) => b.ms - a.ms);
  }

  // The code that ran in the slow frames that overlap the time from one time to another,
  // the longest first (see topScripts).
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

  // How busy the app's processes were in all, as a share of the whole computer, in
  // percent, from what each used of one core (see ProcessReading) and how many cores
  // the computer has.
  static appCpu(processes: ProcessReading[], cores: number) {
    return processes.reduce((sum, process) => sum + process.cpu, 0) / Math.max(1, cores);
  }

  // What a process is, as the Performance page names it: the main process, the page, or
  // what Electron calls it. pagePid is the page's own process's ID.
  static processName(process: ProcessReading, pagePid: number) {
    if (process.type === 'Browser') return 'Main process';
    if (process.pid === pagePid) return 'Page';
    if (process.type === 'GPU') return 'GPU';
    if (process.type === 'Tab') return 'Another page';
    return process.name || process.type;
  }

  // The app's processes in the order the Performance page lists them: the main process,
  // the page (pagePid is its own process's ID) and the GPU first, then the rest, the one
  // that holds the most memory first.
  static processesInOrder(processes: ProcessReading[], pagePid: number) {
    const rank = (process: ProcessReading) =>
      process.type === 'Browser' ? 0 : process.pid === pagePid ? 1 : process.type === 'GPU' ? 2 : 3;
    return processes.toSorted((a, b) => rank(a) - rank(b) || b.memory - a.memory);
  }

  // A part of the app that React's Profilers time, by its id, as the Performance page
  // names it: the sidebar, the page itself, or a part of a chat, named after its tab in
  // tabs, such as 'Tab 3: conversation'.
  static partName(id: string, tabs: Tab[]) {
    if (id === 'sidebar') return 'Sidebar';
    if (id === 'performance') return 'This page';
    const [part, tabId] = id.split(':');
    const tab = tabs.find((each) => String(each.id) === tabId);
    const title = tab ? tab.title : `Tab ${tabId}, deleted`;
    const name = title.length > PerformanceStats.NAME_LENGTH ? `${title.slice(0, PerformanceStats.NAME_LENGTH - 1)}…` : title;
    return `${name}: ${PerformanceStats.CHAT_PARTS[part] ?? part}`;
  }

  // Whether the GPU draws the page, from Chromium's word for each GPU feature (see
  // PerformanceReading in src/lib/bridge.ts): null when it does, or the features drawn in
  // software or not at all, such as ['gpu_compositing'].
  static softwareDrawing(gpu: Record<string, string>, hardwareAcceleration: boolean) {
    const features = ['gpu_compositing', 'rasterization'].filter((feature) => !gpu[feature]?.startsWith('enabled'));
    if (!hardwareAcceleration && features.length === 0) return ['hardware acceleration'];
    return features.length ? features : null;
  }

  // ---- How figures are written ----

  // A time in ms: '<1 ms', '12 ms', '1.2 s'.
  static formatMs(ms: number) {
    if (ms < 1) return '<1 ms';
    if (ms < 1_000) return `${Math.round(ms)} ms`;
    return `${(ms / 1_000).toFixed(1)} s`;
  }

  // A size in bytes, in the largest unit it fills: '512 KB', '120 MB', '1.2 GB'.
  static formatBytes(bytes: number) {
    const units = ['bytes', 'KB', 'MB', 'GB', 'TB'];
    let value = bytes;
    let unit = 0;
    while (value >= 1_024 && unit < units.length - 1) {
      value /= 1_024;
      unit += 1;
    }
    const digits = unit >= 3 && value < 10 ? 1 : 0;
    return `${value.toFixed(digits)} ${units[unit]}`;
  }

  // A share in percent: '0%', '<1%', '12%'.
  static formatPercent(percent: number) {
    if (percent > 0 && percent < 1) return '<1%';
    return `${Math.round(percent)}%`;
  }

  // A count with its thousands marked: '12,345'.
  static formatCount(count: number) {
    return Math.round(count).toLocaleString('en-US');
  }

  // A length of time in seconds, in its two largest units: '38 s', '4 min 10 s',
  // '2 h 5 min', '3 d 2 h'.
  static formatSeconds(seconds: number) {
    const total = Math.max(0, Math.round(seconds));
    if (total < 60) return `${total} s`;
    const minutes = Math.floor(total / 60);
    if (minutes < 60) return `${minutes} min ${total % 60} s`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} h ${minutes % 60} min`;
    return `${Math.floor(hours / 24)} d ${hours % 24} h`;
  }

  // How long ago a time was, from now (both performance.now() or both Date.now()): 'just
  // now', '12 s ago', '4 min ago', '2 h ago'.
  static formatAgo(at: number, now: number) {
    const seconds = Math.max(0, Math.round((now - at) / 1_000));
    if (seconds < 5) return 'just now';
    if (seconds < 60) return `${seconds} s ago`;
    if (seconds < 3_600) return `${Math.floor(seconds / 60)} min ago`;
    return `${Math.floor(seconds / 3_600)} h ago`;
  }

  // A key at a percentile (0.5 for the middle) of keys in all, from the slow ones' times
  // sorted slowest first, or null where it's one of those too quick to be measured.
  private static percentile(slowFirst: number[], keys: number, share: number) {
    const fromTop = Math.floor((1 - share) * keys);
    return fromTop < slowFirst.length ? slowFirst[fromTop] : null;
  }
}
