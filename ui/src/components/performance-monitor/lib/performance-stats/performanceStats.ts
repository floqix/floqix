// The figures the Performance page shows, worked out from what the page and the main
// process measured (see src/services/page-performance/pagePerformance.ts and
// PerformanceReading in src/lib/bridge.ts), and how it writes them. Nothing here reads
// the page, so its test runs it in Node, which doesn't know the @/ alias, so it imports
// by path, and takes what pagePerformance.ts measures by the fields it reads (see
// TimedInteraction, Frame and Render below), as that file needs the page's types, which
// Node's checks don't have.
import type { ChannelTraffic, ClaudeProcessReading, PerformanceReading, ProcessReading, Tab } from '../../../../lib/bridge.ts';
import type { TimedInteraction } from './interfaces/TimedInteraction.ts';
import type { Frame } from './interfaces/Frame.ts';
import type { Render } from './interfaces/Render.ts';
import type { KeySummary } from './interfaces/KeySummary.ts';
import type { ChannelRow } from '../interfaces/ChannelRow.ts';
import type { ProcessRow } from '../interfaces/ProcessRow.ts';
import { ScriptTotal } from './scriptTotal.ts';

export class PerformanceStats {
  // How long a key takes to show before it feels slow, and slower, in ms: under 50ms
  // typing feels immediate, and from 100ms and 200ms the lag is plain to see.
  static readonly KEY_THRESHOLDS_MS = [50, 100, 200];

  // What the sidebar and each page in the chat's place that React's Profilers time is
  // called (see recordRender in src/services/page-performance/pagePerformance.ts, and its
  // IDs in MainPage and CentrePanel).
  private static readonly PAGES: Record<string, string> = {
    sidebar: 'Sidebar',
    performance: 'This page',
    skills: 'Skills page',
    settings: 'Settings page',
    tasks: 'Tasks page',
    task: "A task's page",
    'new-task': 'New task page',
  };

  // What each part of a chat that they time is called (see its IDs in CentrePanel and
  // ClaudeInput).
  private static readonly CHAT_PARTS: Record<string, string> = { chat: 'whole chat', conversation: 'conversation', 'text-box': 'text box' };

  // The longest a tab's name runs in the page's tables, in characters.
  private static readonly NAME_LENGTH = 32;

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
  static topScripts(frames: Frame[]) {
    const bySource = new Map<string, ScriptTotal>();
    for (const frame of frames) {
      for (const script of frame.scripts) {
        const total = bySource.get(script.source) ?? new ScriptTotal(script);
        total.record(script, frame);
        bySource.set(script.source, total);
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

  // How busy the app was in all, as of a reading, as a share of the whole system, in
  // percent: what its own processes and each claude it started, with what runs under it,
  // used of it (see PerformanceReading), added up, as Task Manager counts the processes
  // under an app. Where the claude processes couldn't be measured, its own alone.
  static appCpu(reading: PerformanceReading) {
    return [...reading.processes, ...(reading.claude ?? [])].reduce((sum, process) => sum + process.cpu, 0);
  }

  // The rows of the Performance page's table of processes, as of a reading (see
  // ProcessRow): the app's own processes, in order (see processesInOrder), then each
  // claude it started, with what runs under it, the one that holds the most memory first.
  static processRows(reading: PerformanceReading): ProcessRow[] {
    const own = PerformanceStats.processesInOrder(reading.processes, reading.page).map((process) => ({
      key: String(process.pid),
      name: PerformanceStats.processName(process, reading.page),
      detail: `PID ${process.pid}`,
      cpu: process.cpu,
      memory: process.memory,
    }));
    const claudes = (reading.claude ?? []).toSorted((a, b) => b.memory - a.memory).map((claude) => ({
      key: String(claude.pid),
      name: 'claude',
      detail: PerformanceStats.claudeDetail(claude),
      cpu: claude.cpu,
      memory: claude.memory,
    }));
    return [...own, ...claudes];
  }

  // What a process is, as the Performance page names it: the main process, a renderer
  // process, with the page's own told from any other, the GPU process, or what Electron
  // calls it. pagePid is the ID of the page's own renderer process.
  static processName(process: ProcessReading, pagePid: number) {
    if (process.type === 'Browser') return 'Main process';
    if (process.pid === pagePid) return 'Renderer process';
    if (process.type === 'GPU') return 'GPU process';
    if (process.type === 'Tab') return 'Another renderer process';
    return process.name || process.type;
  }

  // The app's processes in the order the Performance page lists them: the main process,
  // the page's renderer process (pagePid is its ID) and the GPU process first, then the
  // rest, the one that holds the most memory first.
  static processesInOrder(processes: ProcessReading[], pagePid: number) {
    const rank = (process: ProcessReading) =>
      process.type === 'Browser' ? 0 : process.pid === pagePid ? 1 : process.type === 'GPU' ? 2 : 3;
    return processes.toSorted((a, b) => rank(a) - rank(b) || b.memory - a.memory);
  }

  // A part of the app that React's Profilers time, by its ID, as the Performance page
  // names it: the sidebar, a page, or a part of a chat, named after its tab in tabs, such
  // as 'Session 3: conversation'.
  static partName(id: string, tabs: Tab[]) {
    if (id in PerformanceStats.PAGES) return PerformanceStats.PAGES[id];
    const [part, tabId] = id.split(':');
    const tab = tabs.find((each) => String(each.id) === tabId);
    const title = tab ? tab.title : `Session ${tabId}, deleted`;
    const name = title.length > PerformanceStats.NAME_LENGTH ? `${title.slice(0, PerformanceStats.NAME_LENGTH - 1)}…` : title;
    return `${name}: ${PerformanceStats.CHAT_PARTS[part] ?? part}`;
  }

  // Whether the GPU renders the page, from Chromium's word for each GPU feature (see
  // PerformanceReading in src/lib/bridge.ts): null when it does, or the features rendered
  // in software or not at all, such as ['gpu_compositing'].
  static softwareRendering(gpu: Record<string, string>, hardwareAcceleration: boolean) {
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
    const unit = Math.max(0, units.findLastIndex((_, power) => bytes >= 1_024 ** power));
    const value = bytes / 1_024 ** unit;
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

  // What the table of processes writes under a claude's name: its process ID, and how
  // many child processes it has, theirs too, when it has any.
  private static claudeDetail({ pid, processes }: ClaudeProcessReading) {
    const under = processes - 1;
    if (under === 0) return `PID ${pid}`;
    return `PID ${pid}, with ${under} child ${under === 1 ? 'process' : 'processes'}`;
  }

  // A key at a percentile (0.5 for the middle) of keys in all, from the slow ones' times
  // sorted slowest first, or null where it's one of those too quick to be measured.
  private static percentile(slowFirst: number[], keys: number, share: number) {
    const fromTop = Math.floor((1 - share) * keys);
    return fromTop < slowFirst.length ? slowFirst[fromTop] : null;
  }
}
