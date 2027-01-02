// What the page measures of its own speed, for the Performance page (see
// src/components/performance-monitor/): how long each key you press, and each click,
// takes to show on the screen, and what that time went on; the frames that ran long
// enough to keep the page from answering you, with the code that ran in them; and, under
// the dev server, each time a part of the app renders and how long it takes (see
// recordRender, which MainPage, CentrePanel and ClaudeInput give React's Profilers). It also
// tells of each time the page hung, for the log on disk (see onHang, and PageHangLog).
//
// One PagePerformance measures all of it, a service that the components are handed
// rather than import: renderer.tsx makes it as the page loads and provides it to the
// whole page (PagePerformance.Context), and a component that needs it asks for it with
// PagePerformance.usePagePerformance. So it watches from the moment the page loads, and
// the Performance page shows what happened before it opened, back to when the page
// loaded or you last cleared it (clear). Watching costs next to nothing: the browser
// measures each of these anyway, and tells it only of the slow ones.
import { useContext, type ProfilerOnRenderCallback } from 'react';
import type { ChannelTraffic } from '@/lib/bridge';
import type { LongAnimationFrame } from '@/lib/interfaces/LongAnimationFrame';
import type { PageMeasures } from '@/lib/interfaces/PageMeasures';
import type { PageNow } from '@/lib/interfaces/PageNow';
import { LatestItems } from '@/lib/latestItems';
import type { TimedEvent } from './interfaces/TimedEvent';
import type { EventTimingOptions } from './interfaces/EventTimingOptions';
import type { PageHang } from './interfaces/PageHang';
import { FrameEntry } from './frameEntry';
import { InteractionParts } from './interactionParts';
import type { TimedInteraction } from './interfaces/TimedInteraction';
import type { FoundHang } from './page-hangs/FoundHang';
import { PageHangs } from './page-hangs/pageHangs';
import { RenderRecords } from './render-records/renderRecords';
import { UntypedFields } from './untypedFields';
import { ServiceContext } from '@/lib/serviceContext';

// What the page measures of its own speed (see the top of this file). It starts watching
// as it's made, and keeps what it measures until it's cleared. It never stops, as there's
// one for the page's whole life: a change to this file under the dev server reloads the
// page rather than swap the file in, as renderer.tsx, which makes it, can't be swapped.
export class PagePerformance {
  // How many of each are kept, the latest.
  private static readonly INTERACTIONS = 1_000;
  private static readonly EVENTS = 5_000;
  private static readonly FRAMES = 500;

  // Every event that takes 16ms, a frame, or more: the least the Event Timing API reports
  // (see EventTimingOptions).
  private static readonly EVENT_OPTIONS: EventTimingOptions = { type: 'event', durationThreshold: 16, buffered: true };

  // Whether the browser measures interactions and long animation frames at all.
  private static readonly SUPPORTED = PerformanceObserver.supportedEntryTypes;
  private static readonly interactionsMeasured = PagePerformance.SUPPORTED.includes('event');
  private static readonly framesMeasured = PagePerformance.SUPPORTED.includes('long-animation-frame');

  // Hands the one PagePerformance down from renderer.tsx to every part of the page (see
  // usePagePerformance). It holds nothing outside it, where there's none.
  static readonly Context = ServiceContext.create<PagePerformance>();

  // What has been measured since the page loaded or was last cleared (see PageMeasures).
  private since = 0;
  private sinceDate = performance.timeOrigin;
  private keysBefore = 0;
  private clicksBefore = 0;
  private trafficStart: ChannelTraffic[] = [];
  private readonly interactions = new Map<number, TimedInteraction>();
  private readonly frames = new LatestItems<LongAnimationFrame>(PagePerformance.FRAMES);
  private readonly renders = new RenderRecords();

  // The events that say what an interaction's time went on (see InteractionParts), those from
  // before it was last cleared too, as a click on Clear starts before it clears.
  private readonly events = new LatestItems<TimedEvent>(PagePerformance.EVENTS);

  // The page's hangs, and who's told of each (see onHang).
  private readonly hangs = new PageHangs((hang) => this.tellOfHang(hang));
  private hangListener: (hang: PageHang) => void = () => {};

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
  static mainMonitor() {
    return 'performanceMonitor' in window ? window.performanceMonitor : undefined;
  }

  // The page as it is now (see PageNow), its memory as Chromium tells it
  // (performance.memory).
  static pageNow(): PageNow {
    const memory: unknown = Reflect.get(performance, 'memory');
    return {
      elements: document.getElementsByTagName('*').length,
      animations: document.getAnimations().filter((animation) => animation.playState === 'running').length,
      heapUsed: UntypedFields.numberIn(memory, 'usedJSHeapSize') || undefined,
      heapTotal: UntypedFields.numberIn(memory, 'totalJSHeapSize') || undefined,
    };
  }

  // Keeps a render of a part of the app, as React's Profiler reports it (see Render), for
  // a Profiler's onRender. It's an arrow function, so a component can hand it on by
  // itself (onRender={recordRender}). React reports renders only in its development
  // build, which the dev server runs (npm run dev); the built app's Profilers report none.
  readonly recordRender: ProfilerOnRenderCallback = (id, _phase, actualDuration, _baseDuration, startTime) => {
    this.renders.record({ id, at: startTime, ms: actualDuration });
  };

  // Has listener told of each hang of the page (see PageHangs), a second or more after it, those
  // since the page loaded too, whatever has been cleared.
  onHang(listener: (hang: PageHang) => void) {
    this.hangListener = listener;
  }

  // What has been measured since the page loaded or was last cleared (see PageMeasures),
  // as copies.
  measures(): PageMeasures {
    const events = this.events.all();
    return {
      since: this.since,
      sinceDate: this.sinceDate,
      keys: (performance.eventCounts.get('keydown') ?? 0) - this.keysBefore,
      clicks: (performance.eventCounts.get('pointerdown') ?? 0) - this.clicksBefore,
      interactions: [...this.interactions.values()].map((interaction) => InteractionParts.of(interaction, events)),
      frames: this.frames.all(),
      renders: this.renders.latest(),
      renderTotals: this.renders.totals(),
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
    this.frames.clear();
    this.renders.clear();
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

  // Has the browser tell it of each long animation frame (see readFrame), where it
  // measures them.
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
    this.events.add({ start: entry.processingStart, end: entry.processingEnd, paint: entry.startTime + entry.duration });
    if (!entry.interactionId) return;
    const interaction = {
      id: entry.interactionId,
      at: entry.startTime,
      kind: /^(pointer|mouse|click|touch)/.test(entry.name) ? 'click' : 'key',
      ms: entry.duration,
    };
    this.hangs.addInteraction(interaction);
    if (entry.startTime < this.since) return;
    const kept = this.interactions.get(interaction.id);
    if (kept && kept.ms >= interaction.ms) return;
    this.interactions.set(interaction.id, interaction);
    if (this.interactions.size > PagePerformance.INTERACTIONS) {
      const oldest = this.interactions.keys().next();
      if (!oldest.done) this.interactions.delete(oldest.value);
    }
  }

  // A long animation frame the browser reports (see LongAnimationFrame).
  private readFrame(entry: PerformanceEntry) {
    const frame = FrameEntry.read(entry);
    this.hangs.addFrame(frame);
    if (entry.startTime >= this.since) this.frames.add(frame);
  }

  private tellOfHang({ interaction, ...hang }: FoundHang) {
    this.hangListener({ ...hang, interaction: interaction && InteractionParts.of(interaction, this.events.all()) });
  }
}
