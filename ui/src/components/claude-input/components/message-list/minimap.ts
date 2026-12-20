import { useLayoutEffect, useRef, type RefObject } from 'react';
import { FollowEnd } from './followEnd';
import type { MinimapGeometry } from './lib/interfaces/MinimapGeometry';

// Measures what the turn minimap (TurnMinimap) draws: one tick for each turn, a message
// you sent and everything up to the next one, and which turn you're reading.
//
// - The ticks sit 8px apart, closer if they wouldn't otherwise fit in the minimap with
//   6px to spare at each end, and the column of them is centred in it.
// - Pressing a tick scrolls the list so that turn's message sits where your latest one
//   sits at the end of the list, a fifth of the way down (FollowEnd.promptInset), or as
//   near there as the list goes (scrollToTurn). As the user asked, this shows the
//   message, where centring the whole turn would leave the message of a turn taller
//   than the list out of view.
// - Pressing anywhere else in the minimap scrolls the list as a scrollbar would, with an
//   invisible thumb centred under the pointer (scrollToPointer), and dragging keeps
//   scrolling (scrollByDrag). The wheel (scrollBy) and the keys (scrollByKey) scroll it
//   too.
// - The turn you're reading is the last one whose message has reached that same place,
//   so the tick you pressed marks it, or the first turn before any has. At the end of
//   the list it's the last turn.
// - The minimap gets out of the way when it would come within 16px of the text: the
//   list is then too narrow for both.
//
// MessageList measures again on every scroll (measure); a ResizeObserver measures when
// the list, its content or the minimap change size. The measurements are kept here
// rather than in MessageList's state, so a scroll redraws the minimap and not every
// message. TurnMinimap reads them with useSyncExternalStore.

// The measurements of one list's minimap, which TurnMinimap reads with
// useSyncExternalStore, and what scrolls the list from the minimap. useTurnMinimap makes
// one for each list.
export class Minimap {
  private static readonly TICK_PITCH_PX = 8;
  private static readonly TICK_ENDS_PX = 12;
  // The size of the invisible thumb a press on the minimap scrolls with.
  private static readonly MIN_THUMB_PX = 40;
  private static readonly AT_END_PX = 2;
  // A message this far below where a pressed tick parks it still counts as there, as the
  // list can land a fraction of a pixel short.
  private static readonly PARKED_PX = 2;
  private static readonly TEXT_CLEARANCE_PX = 16;
  // How far the arrow keys scroll the list, and the share of a screen Page Up and Page
  // Down do.
  private static readonly KEY_STEP_PX = 48;
  private static readonly PAGE_SHARE = 0.85;

  private static readonly NOTHING: MinimapGeometry = {
    markers: [],
    current: -1,
    percent: 0,
    atEnd: true,
    thumbHeight: 0,
    crowded: false,
  };

  // TurnMinimap puts its track element here.
  readonly trackRef: RefObject<HTMLDivElement | null> = { current: null };
  private readonly getList: () => HTMLElement | null;
  private readonly getContent: () => HTMLElement | null;
  private readonly listeners = new Set<() => void>();
  private snapshot = Minimap.NOTHING;
  // Where each turn's message is in the list, measured again only when the content
  // changes, or a tick is pressed.
  private turnsKey = '';
  private turnTops: number[] = [];

  private constructor(getList: () => HTMLElement | null, getContent: () => HTMLElement | null) {
    this.getList = getList;
    this.getContent = getContent;
  }

  // The minimap of a list, for the component that calls it, made once for it. listRef is
  // the scrolling element and contentRef the element inside it that holds the messages.
  // A message you sent carries data-turn-start; it and the elements after it, up to the
  // next one, make its turn.
  static useTurnMinimap(listRef: RefObject<HTMLElement | null>, contentRef: RefObject<HTMLElement | null>) {
    const minimap = useRef<Minimap | null>(null);
    minimap.current ??= new Minimap(
      () => listRef.current,
      () => contentRef.current,
    );

    // While the list is shown: in a hidden tab React stops its effects.
    useLayoutEffect(
      () => minimap.current?.watch(listRef.current, contentRef.current),
      [listRef, contentRef],
    );

    return minimap.current;
  }

  // Measures what the minimap draws, and tells its readers when that has changed.
  measure() {
    const list = this.getList();
    const content = this.getContent();
    const track = this.trackRef.current;
    // Not shown, as in a hidden tab: nothing to measure.
    if (!list || !content || !track || list.clientHeight === 0) return;
    const turnTops = this.turnTopsIn(list, content);
    const atEnd = Minimap.maxScrollOf(list) - list.scrollTop <= Minimap.AT_END_PX;
    this.publish({
      markers: Minimap.ticks(turnTops.length, track.clientHeight),
      current: Minimap.readingTurn(turnTops, Minimap.readingLine(list), atEnd),
      percent: Minimap.percentScrolled(list),
      atEnd,
      thumbHeight: Minimap.thumbHeight(list, track),
      crowded: Minimap.crowded(track, content),
    });
  }

  // Scrolls the list, as far as it goes, and measures at once rather than at the scroll
  // event: a press on the minimap also focuses it, and the focus picks its tick from
  // where the list now is.
  scrollTo(top: number) {
    const list = this.getList();
    if (!list) return;
    list.scrollTop = Minimap.clamp(top, 0, Minimap.maxScrollOf(list));
    this.measure();
  }

  // Scrolls the list so the message that starts the turn at index sits
  // FollowEnd.promptInset below its top, as far as the list goes. The turns are measured
  // afresh, so the press finds the message where it is now, whatever has changed size
  // since the last measure.
  scrollToTurn(index: number) {
    const list = this.getList();
    const content = this.getContent();
    if (!list || !content) return;
    this.turnTops = Minimap.measureTurnTops(content);
    const top = this.turnTops[index];
    if (top === undefined) return;
    this.scrollTo(top - FollowEnd.promptInset(list));
  }

  // Scrolls the list as a scrollbar would for a press on its track at clientY, a place on
  // the window: as far down its content as the thumb, centred there, is down the track.
  scrollToPointer(clientY: number) {
    const track = this.trackRef.current;
    if (!track) return;
    const { thumbHeight } = this.snapshot;
    const travel = Math.max(1, track.clientHeight - thumbHeight);
    const offset = clientY - track.getBoundingClientRect().top - thumbHeight / 2;
    const top = Math.min(travel, Math.max(0, offset));
    this.scrollTo((top / travel) * this.metrics().maxScroll);
  }

  // Scrolls the list on from where it was when a drag on the minimap started (from, its
  // scrollTop then), as far as a scrollbar's thumb moved by moved px would take it.
  scrollByDrag(from: number, moved: number) {
    const track = this.trackRef.current;
    if (!track) return;
    const travel = Math.max(1, track.clientHeight - this.snapshot.thumbHeight);
    this.scrollTo(from + (moved / travel) * this.metrics().maxScroll);
  }

  // Scrolls the list on by px, up when it's less than 0, as a wheel does.
  scrollBy(px: number) {
    this.scrollTo(this.metrics().scrollTop + px);
  }

  // Scrolls the list as a scrollbar's keys do: the arrows 48px, Page Up and Page Down
  // most of a screen, Home and End to the ends. Whether key is one of those, as any other
  // takes the list nowhere.
  scrollByKey(key: string) {
    const { scrollTop, maxScroll, clientHeight } = this.metrics();
    const page = Math.max(Minimap.KEY_STEP_PX, clientHeight * Minimap.PAGE_SHARE);
    const moves: Record<string, number | undefined> = {
      ArrowUp: scrollTop - Minimap.KEY_STEP_PX,
      ArrowDown: scrollTop + Minimap.KEY_STEP_PX,
      PageUp: scrollTop - page,
      PageDown: scrollTop + page,
      Home: 0,
      End: maxScroll,
    };
    const next = moves[key];
    if (next === undefined) return false;
    this.scrollTo(next);
    return true;
  }

  // The tick nearest a pointer at clientY, a place on the window, by its turn's index.
  tickNearest(clientY: number) {
    const y = clientY - (this.trackRef.current?.getBoundingClientRect().top ?? 0);
    const { markers } = this.snapshot;
    return markers.reduce((nearest, marker, index) => (Math.abs(marker.top - y) < Math.abs(markers[nearest].top - y) ? index : nearest), 0);
  }

  // The tick for where the list is: as far down the ticks as the list is scrolled down
  // its content, by its turn's index.
  tickForScroll() {
    const count = this.snapshot.markers.length;
    return Math.min(count - 1, Math.round((this.snapshot.percent / 100) * (count - 1)));
  }

  // Where the list is right now.
  metrics() {
    const list = this.getList();
    if (!list) return { scrollTop: 0, maxScroll: 0, clientHeight: 0 };
    return { scrollTop: list.scrollTop, maxScroll: Minimap.maxScrollOf(list), clientHeight: list.clientHeight };
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  readonly getSnapshot = () => this.snapshot;

  // Measures whenever the list, its content or the minimap changes size, until the
  // returned function is called.
  private watch(list: HTMLElement | null, content: HTMLElement | null) {
    if (!list || !content) return;
    const observer = new ResizeObserver(() => this.measure());
    observer.observe(list);
    observer.observe(content);
    if (this.trackRef.current) observer.observe(this.trackRef.current);
    this.measure();
    return () => observer.disconnect();
  }

  // Replaces the snapshot only when something a reader would see has changed.
  private publish(next: MinimapGeometry) {
    if (Minimap.looksTheSame(this.snapshot, next)) return;
    this.snapshot = next;
    for (const listener of this.listeners) listener();
  }

  // Where each turn's message is in the list (see measureTurnTops), measured again only
  // when the content has changed: its height, its width or how many elements it holds.
  private turnTopsIn(list: HTMLElement, content: HTMLElement) {
    const key = `${list.scrollHeight}x${list.clientWidth}x${content.childElementCount}`;
    if (key !== this.turnsKey) {
      this.turnsKey = key;
      this.turnTops = Minimap.measureTurnTops(content);
    }
    return this.turnTops;
  }

  // Whether a reader would see two measurements the same: the same turn read, scroll, end
  // and room, and the thumb and each tick within half a pixel.
  private static looksTheSame(before: MinimapGeometry, after: MinimapGeometry) {
    return (
      before.current === after.current &&
      before.percent === after.percent &&
      before.atEnd === after.atEnd &&
      before.crowded === after.crowded &&
      Math.abs(before.thumbHeight - after.thumbHeight) < 0.5 &&
      before.markers.length === after.markers.length &&
      before.markers.every((marker, index) => Math.abs(marker.top - after.markers[index].top) < 0.5)
    );
  }

  // Each of count turns' ticks, by its top in a track trackHeight tall: 8px apart, closer
  // if they wouldn't otherwise fit with 6px to spare at each end, the column of them
  // centred.
  private static ticks(count: number, trackHeight: number) {
    const pitch = count > 1 ? Math.min(Minimap.TICK_PITCH_PX, (trackHeight - Minimap.TICK_ENDS_PX) / (count - 1)) : 0;
    const start = (trackHeight - pitch * Math.max(0, count - 1)) / 2;
    return Array.from({ length: count }, (_, index) => ({ top: start + index * pitch }));
  }

  // The height of the invisible thumb a press scrolls with: as much of the track as the
  // list shows of its content, at least 40px, or the whole track while the list doesn't
  // scroll.
  private static thumbHeight(list: HTMLElement, track: HTMLElement) {
    const trackHeight = track.clientHeight;
    return Minimap.maxScrollOf(list) > 1 ? Math.max(Minimap.MIN_THUMB_PX, trackHeight * (list.clientHeight / list.scrollHeight)) : trackHeight;
  }

  // How far down the list is scrolled, from 0 to 100.
  private static percentScrolled(list: HTMLElement) {
    const maxScroll = Minimap.maxScrollOf(list);
    const fraction = maxScroll > 0 ? Minimap.clamp(list.scrollTop / maxScroll, 0, 1) : 0;
    return Math.round(fraction * 100);
  }

  // Whether the minimap (track) comes within 16px of the text (content), when the list is
  // too narrow for both.
  private static crowded(track: HTMLElement, content: HTMLElement) {
    return track.getBoundingClientRect().left - content.getBoundingClientRect().right < Minimap.TEXT_CLEARANCE_PX;
  }

  // Where a turn's message counts as reached, in the list's scrolled content: where a
  // pressed tick parks it, and a little below.
  private static readingLine(list: HTMLElement) {
    return list.scrollTop + FollowEnd.promptInset(list) + Minimap.PARKED_PX;
  }

  private static maxScrollOf(list: HTMLElement) {
    return Math.max(0, list.scrollHeight - list.clientHeight);
  }

  private static clamp(value: number, low: number, high: number) {
    return Math.min(high, Math.max(low, value));
  }

  // The top of each turn's message in the list's scrolled content. Layout offsets, which
  // a message still rising into place doesn't change.
  private static measureTurnTops(content: HTMLElement) {
    const tops: number[] = [];
    for (const element of content.children) {
      if (element instanceof HTMLElement && element.hasAttribute('data-turn-start'))
        tops.push(content.offsetTop + element.offsetTop);
    }
    return tops;
  }

  // The turn being read: the last whose message has reached the reading line, the first
  // before any has, the last at the end of the list.
  private static readingTurn(turnTops: number[], readingLine: number, atEnd: boolean) {
    if (turnTops.length === 0) return -1;
    if (atEnd) return turnTops.length - 1;
    let reading = 0;
    turnTops.forEach((top, index) => {
      if (top <= readingLine) reading = index;
    });
    return reading;
  }
}
