// What the page measures of its own speed, for the Performance page (see
// src/components/performance-monitor/): how long each key you press, and each click,
// takes to show on the screen, and what that time went on; the frames that ran long
// enough to keep the page from answering you, with the code that ran in them; and, under
// the dev server, each time a part of the app renders and how long it takes (see
// recordRender, which MainPage, CentrePanel and ClaudeInput give React's Profilers).
//
// One PagePerformance measures all of it, a service that the components are handed
// rather than import: renderer.tsx makes it as the page loads and provides it to the
// whole page (PagePerformance.Context), and a component that needs it asks for it with
// PagePerformance.usePagePerformance. So it watches from the moment the page loads, and
// the Performance page shows what happened before it opened, back to when the page
// loaded or you last cleared it (clear). Watching costs next to nothing: the browser
// measures each of these anyway, and tells it only of the slow ones.
import { createContext, useContext, type ProfilerOnRenderCallback } from 'react';
import type { ChannelTraffic, PerformanceMonitorBridge } from '@/lib/bridge';
import type { Interaction } from './interfaces/Interaction';
import type { SlowFrame } from './interfaces/SlowFrame';
import type { Render } from './interfaces/Render';
import type { PageMeasures } from './interfaces/PageMeasures';
import type { TimedEvent } from './interfaces/TimedEvent';
import type { EventTimingOptions } from './interfaces/EventTimingOptions';

// An interaction as its slowest event has it, before its time is split into its parts
// (see withParts).
type Timed = Omit<Interaction, 'waiting' | 'handling' | 'drawing'>;

// What the page measures of its own speed (see the top of this file). It starts watching
// as it's made, and keeps what it measures until it's cleared. It never stops, as there's
// one for the page's whole life: a change to this file under the dev server reloads the
// page rather than swap the file in, as renderer.tsx, which makes it, can't be swapped.
export class PagePerformance {
  // How many of each are kept, the latest.
  private static readonly INTERACTIONS = 1_000;
  private static readonly EVENTS = 5_000;
  private static readonly FRAMES = 500;
  private static readonly RENDERS = 5_000;

  // The browser rounds an event's duration to 8ms, so the frames of events drawn together
  // can differ by that much.
  private static readonly ROUNDING_MS = 8;

  // Every event that takes 16ms, a frame, or more: the least the Event Timing API reports
  // (see EventTimingOptions).
  private static readonly EVENT_OPTIONS: EventTimingOptions = { type: 'event', durationThreshold: 16, buffered: true };

  // Whether the browser measures interactions and slow frames at all.
  private static readonly SUPPORTED = PerformanceObserver.supportedEntryTypes;
  private static readonly interactionsMeasured = PagePerformance.SUPPORTED.includes('event');
  private static readonly framesMeasured = PagePerformance.SUPPORTED.includes('long-animation-frame');

  // Hands the one PagePerformance down from renderer.tsx to every part of the page (see
  // usePagePerformance). It holds null outside it, where there's none.
  static readonly Context = createContext<PagePerformance | null>(null);

  // What has been measured since the page loaded or was last cleared (see PageMeasures).
  private since = 0;
  private sinceDate = performance.timeOrigin;
  private keysBefore = 0;
  private clicksBefore = 0;
  private trafficStart: ChannelTraffic[] = [];
  private readonly interactions = new Map<number, Timed>();
  private events: TimedEvent[] = [];
  private frames: SlowFrame[] = [];
  private renders: Render[] = [];
  private readonly renderTotals = new Map<string, { count: number; ms: number; slowest: number }>();

  // Starts watching: takes what has passed between the page and the main process so far
  // as the start (see startTraffic), and has the browser tell it of each slow event and
  // frame, those since the page loaded included (buffered).
  constructor() {
    this.startTraffic();
    this.watchEvents();
    this.watchFrames();
  }

  // The PagePerformance that renderer.tsx made as the page loaded, for a component that
  // times its renders (recordRender) or shows what was measured (the Performance page).
  static usePagePerformance(): PagePerformance {
    const pagePerformance = useContext(PagePerformance.Context);
    if (!pagePerformance) throw new Error('usePagePerformance found no PagePerformance.Context above it (see renderer.tsx).');
    return pagePerformance;
  }

  // What the main process measures, or undefined in a page whose app started before it
  // measured anything, as an app keeps the preload it started with (see preload.ts), and so
  // has no window.performanceMonitor, until it restarts.
  static mainMonitor(): PerformanceMonitorBridge | undefined {
    return 'performanceMonitor' in window ? window.performanceMonitor : undefined;
  }

  // The page as it is now: how many elements it has, those of the chats that are hidden
  // included; how many animations are running on it; and its JavaScript's memory, used and
  // set aside, in bytes, as Chromium tells it (performance.memory), or undefined.
  static pageNow() {
    const memory: unknown = Reflect.get(performance, 'memory');
    return {
      elements: document.getElementsByTagName('*').length,
      animations: document.getAnimations().filter((animation) => animation.playState === 'running').length,
      heapUsed: PagePerformance.numberIn(memory, 'usedJSHeapSize') || undefined,
      heapTotal: PagePerformance.numberIn(memory, 'totalJSHeapSize') || undefined,
    };
  }

  // Keeps a render of a part of the app, as React's Profiler reports it (see Render), for
  // a Profiler's onRender. It's an arrow function, so a component can hand it on by
  // itself (onRender={recordRender}). React reports renders only in its development
  // build, which the dev server runs (npm run dev); the built app's Profilers report none.
  readonly recordRender: ProfilerOnRenderCallback = (id, _phase, actualDuration, _baseDuration, startTime) => {
    this.renders.push({ id, at: startTime, ms: actualDuration });
    if (this.renders.length > PagePerformance.RENDERS * 2) this.renders = this.renders.slice(-PagePerformance.RENDERS);
    const total = this.renderTotals.get(id) ?? { count: 0, ms: 0, slowest: 0 };
    total.count += 1;
    total.ms += actualDuration;
    total.slowest = Math.max(total.slowest, actualDuration);
    this.renderTotals.set(id, total);
  };

  // What has been measured since the page loaded or was last cleared (see PageMeasures),
  // as copies.
  measures(): PageMeasures {
    return {
      since: this.since,
      sinceDate: this.sinceDate,
      keys: (performance.eventCounts.get('keydown') ?? 0) - this.keysBefore,
      clicks: (performance.eventCounts.get('pointerdown') ?? 0) - this.clicksBefore,
      interactions: [...this.interactions.values()].map((interaction) => PagePerformance.withParts(interaction, this.events)),
      frames: [...this.frames],
      renders: this.renders.slice(-PagePerformance.RENDERS),
      renderTotals: new Map([...this.renderTotals].map(([id, total]) => [id, { ...total }])),
      interactionsMeasured: PagePerformance.interactionsMeasured,
      framesMeasured: PagePerformance.framesMeasured,
      trafficStart: this.trafficStart,
    };
  }

  // Forgets all that was measured, to measure again from now.
  clear() {
    this.since = performance.now();
    this.sinceDate = Date.now();
    this.keysBefore = performance.eventCounts.get('keydown') ?? 0;
    this.clicksBefore = performance.eventCounts.get('pointerdown') ?? 0;
    this.interactions.clear();
    this.events = [];
    this.frames = [];
    this.renders = [];
    this.renderTotals.clear();
    this.startTraffic();
  }

  // Takes what has passed between the page and the main process as of now as the start,
  // once the main process says. One whose code is older than the page's can't, and its
  // messages count from when it started.
  private startTraffic() {
    PagePerformance.mainMonitor()
      ?.traffic()
      .then((traffic) => {
        this.trafficStart = traffic;
      })
      .catch(() => {});
  }

  // Has the browser tell it of each slow event (see readEvent), where it measures them.
  private watchEvents() {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (entry instanceof PerformanceEventTiming) this.readEvent(entry);
    });
    if (PagePerformance.interactionsMeasured) observer.observe(PagePerformance.EVENT_OPTIONS);
  }

  // Has the browser tell it of each slow frame (see readFrame), where it measures them.
  private watchFrames() {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) this.readFrame(entry);
    });
    if (PagePerformance.framesMeasured) observer.observe({ type: 'long-animation-frame', buffered: true });
  }

  // An event the browser timed (see Interaction). Each is kept, as a key is several
  // events (keydown, keypress, and beforeinput and input as its character goes in), and
  // the app's code for it, React's renders included, can run in any of them. The
  // interaction it's part of, if any, keeps its slowest event's time, as the browser's
  // own measure of a slow interaction (INP) does.
  private readEvent(entry: PerformanceEventTiming) {
    if (entry.startTime < this.since) return;
    this.events.push({ start: entry.processingStart, end: entry.processingEnd, paint: entry.startTime + entry.duration });
    if (this.events.length > PagePerformance.EVENTS * 2) this.events = this.events.slice(-PagePerformance.EVENTS);
    if (!entry.interactionId) return;
    const kept = this.interactions.get(entry.interactionId);
    if (kept && kept.ms >= entry.duration) return;
    this.interactions.set(entry.interactionId, {
      id: entry.interactionId,
      at: entry.startTime,
      kind: /^(pointer|mouse|click|touch)/.test(entry.name) ? 'click' : 'key',
      ms: entry.duration,
    });
    if (this.interactions.size > PagePerformance.INTERACTIONS) {
      const oldest = this.interactions.keys().next();
      if (!oldest.done) this.interactions.delete(oldest.value);
    }
  }

  // A slow frame the browser reports (see SlowFrame).
  private readFrame(entry: PerformanceEntry) {
    if (entry.startTime < this.since) return;
    const layoutStart = PagePerformance.numberIn(entry, 'styleAndLayoutStart');
    const scripts: unknown = Reflect.get(entry, 'scripts');
    this.frames.push({
      at: entry.startTime,
      ms: entry.duration,
      blocking: PagePerformance.numberIn(entry, 'blockingDuration'),
      drawing: layoutStart > 0 ? Math.max(0, entry.startTime + entry.duration - layoutStart) : 0,
      scripts: (Array.isArray(scripts) ? scripts : []).map((script: unknown) => {
        const fn = PagePerformance.textIn(script, 'sourceFunctionName') || '(anonymous)';
        const file = PagePerformance.fileName(PagePerformance.textIn(script, 'sourceURL')) || 'the page';
        return {
          invoker: PagePerformance.invokerName(script),
          fn,
          file,
          source: `${fn} in ${file}`,
          ms: PagePerformance.numberIn(script, 'duration'),
          forcedLayout: PagePerformance.numberIn(script, 'forcedStyleAndLayoutDuration'),
        };
      }),
    });
    if (this.frames.length > PagePerformance.FRAMES) this.frames = this.frames.slice(-PagePerformance.FRAMES);
  }

  // A number or text the browser gives on an entry that TypeScript's types for the page
  // don't have yet, such as a slow frame's (see readFrame): field of value, or 0 or ''
  // when it isn't there or is something else.
  private static numberIn(value: unknown, field: string): number {
    const found: unknown = typeof value === 'object' && value !== null ? Reflect.get(value, field) : undefined;
    return typeof found === 'number' ? found : 0;
  }
  private static textIn(value: unknown, field: string): string {
    const found: unknown = typeof value === 'object' && value !== null ? Reflect.get(value, field) : undefined;
    return typeof found === 'string' ? found : '';
  }

  // A file's name from its URL, as the page loaded it: 'TextBox.tsx' for
  // http://localhost:5173/src/.../TextBox.tsx?t=1, or the URL itself when it has none.
  private static fileName(url: string) {
    const name = url.split(/[?#]/)[0].split('/').pop();
    return name || url;
  }

  // The first of the events kept whose listeners started at or after a time, as they're
  // kept in the order they ran.
  private static firstEventFrom(events: TimedEvent[], time: number) {
    let low = 0;
    let high = events.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (events[middle].start < time) low = middle + 1;
      else high = middle;
    }
    return low;
  }

  // An interaction's time in its parts (see Interaction), from the events kept that ran
  // from when it happened until the frame that showed it: waiting until the first of them
  // started, handling them all, and drawing the rest.
  private static withParts(interaction: Timed, events: TimedEvent[]): Interaction {
    const paint = interaction.at + interaction.ms + PagePerformance.ROUNDING_MS;
    let first: number | undefined;
    let handling = 0;
    for (let index = PagePerformance.firstEventFrom(events, interaction.at); index < events.length && events[index].start <= paint; index++) {
      const event = events[index];
      if (event.end > paint) continue;
      first ??= event.start;
      handling += event.end - event.start;
    }
    const waiting = first === undefined ? 0 : first - interaction.at;
    handling = Math.max(0, Math.min(handling, interaction.ms - waiting));
    return { ...interaction, waiting, handling, drawing: Math.max(0, interaction.ms - waiting - handling) };
  }

  // What called code in a slow frame: an event listener, a timer or a callback by name,
  // or a script by its file's name.
  private static invokerName(script: unknown) {
    const invoker = PagePerformance.textIn(script, 'invoker') || PagePerformance.textIn(script, 'invokerType');
    return /^[a-z]+:\/\//i.test(invoker) ? PagePerformance.fileName(invoker) : invoker;
  }
}
