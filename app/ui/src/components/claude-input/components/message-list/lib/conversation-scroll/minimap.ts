import { createRef, useLayoutEffect, useRef } from 'react';
import { ChangeNotifier } from '@/lib/changeNotifier';
import { ScrollPosition } from './scrollPosition';
import type { MinimapGeometry } from './interfaces/MinimapGeometry';
import type { TurnPlace } from './interfaces/TurnPlace';
import type { TurnPlaces } from './turnPlaces';

// Measures what the turn minimap (TurnMinimap) draws: one tick for each turn, a message
// you sent and everything up to the next one, and which turn you're reading.
//
// - The ticks sit 8px apart, closer if they wouldn't otherwise fit in the minimap with
//   6px to spare at each end, and the column of them is centred in it.
// - Pressing a tick scrolls the list so that turn's message sits where your latest one
//   sits at the end of the list, a fifth of the way down (ScrollPosition.promptInset), or as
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
// - All of these are your own scrolling, so they stop the list following its end (see
//   ScrollPosition.pause), and pressing a tick, a jump (see ScrollPosition.jumping).
// - The minimap gets out of the way when it would come within 16px of the text: the
//   list is then too narrow for both.
//
// It's measured again on every scroll (measure), and by a ResizeObserver when the list,
// its content or the minimap change size.

// The measurements of one list's minimap, which useGeometry reads, and what scrolls the
// list from the minimap. useTurnMinimap makes one for each list.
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
  readonly trackRef = createRef<HTMLDivElement>();
  private readonly listRef: ReturnType<typeof createRef<HTMLElement>>;
  private readonly contentRef: ReturnType<typeof createRef<HTMLElement>>;
  // Where each turn's message is in the list, and what keeps the list at its end.
  private readonly turns: TurnPlaces;
  private readonly position: ScrollPosition;
  private readonly changes = new ChangeNotifier();
  private snapshot = Minimap.NOTHING;

  private constructor(listRef: ReturnType<typeof createRef<HTMLElement>>, contentRef: ReturnType<typeof createRef<HTMLElement>>, turns: TurnPlaces, position: ScrollPosition) {
    this.listRef = listRef;
    this.contentRef = contentRef;
    this.turns = turns;
    this.position = position;
  }

  // The minimap of a list, for the component that calls it, made once for it. listRef is
  // the scrolling element, contentRef the element inside it that holds the messages, turns
  // where the message that starts each turn is, and position where the list is scrolled to.
  static useTurnMinimap(
    listRef: ReturnType<typeof createRef<HTMLElement>>,
    contentRef: ReturnType<typeof createRef<HTMLElement>>,
    turns: TurnPlaces,
    position: ScrollPosition,
  ) {
    const minimap = useRef<Minimap>(null);
    minimap.current ??= new Minimap(
      listRef,
      contentRef,
      turns,
      position,
    );

    // While the list is shown: in a hidden tab React stops its effects.
    useLayoutEffect(
      () => minimap.current?.watch(),
      [listRef, contentRef],
    );

    return minimap.current;
  }

  // What minimap draws, as it last measured it, for the component that draws it, drawn
  // again when that changes.
  static useGeometry(minimap: Minimap) {
    return ChangeNotifier.useValue(minimap.changes, () => minimap.snapshot);
  }

  // Whether the list is at its end, as minimap last measured it, for the component that
  // calls it, drawn again when that changes.
  static useAtEnd(minimap: Minimap) {
    return ChangeNotifier.useValue(minimap.changes, () => minimap.snapshot.atEnd);
  }

  // Measures what the minimap draws, and tells its readers when that has changed.
  measure() {
    const list = this.listRef.current;
    const content = this.contentRef.current;
    const track = this.trackRef.current;
    // Not shown, as in a hidden tab: nothing to measure.
    if (!list || !content || !track || list.clientHeight === 0) return;
    const turns = this.turns.all();
    const atEnd = Minimap.maxScrollOf(list) - list.scrollTop <= Minimap.AT_END_PX;
    this.publish({
      markers: Minimap.ticks(turns.length, track.clientHeight),
      current: Minimap.readingTurn(turns, Minimap.readingLine(list), atEnd),
      percent: Minimap.percentScrolled(list),
      atEnd,
      thumbHeight: Minimap.thumbHeight(list, track),
      crowded: Minimap.crowded(track, content),
    });
  }

  // Scrolls the list so the message that starts the turn at index sits
  // ScrollPosition.promptInset below its top, as far as the list goes. The turns are found
  // afresh, so the press finds the message where it is now, whatever has changed size
  // since the last measure.
  scrollToTurn(index: number) {
    this.position.jumping();
    const list = this.listRef.current;
    const turn = this.turns.afresh().at(index);
    if (list && turn) this.land(turn.top - ScrollPosition.promptInset(list));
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
    const moves = new Map([
      ['ArrowUp', scrollTop - Minimap.KEY_STEP_PX],
      ['ArrowDown', scrollTop + Minimap.KEY_STEP_PX],
      ['PageUp', scrollTop - page],
      ['PageDown', scrollTop + page],
      ['Home', 0],
      ['End', maxScroll],
    ]);
    const next = moves.get(key);
    if (next === undefined) return false;
    this.scrollTo(next);
    return true;
  }

  // The tick nearest a pointer at clientY, a place on the window, by its turn's index, and
  // of two as near, the first.
  tickNearest(clientY: number) {
    const y = clientY - (this.trackRef.current?.getBoundingClientRect().top ?? 0);
    const distances = this.snapshot.markers.map((marker) => Math.abs(marker.top - y));
    return distances.indexOf(Math.min(...distances));
  }

  // The tick for where the list is: as far down the ticks as the list is scrolled down
  // its content, by its turn's index.
  tickForScroll() {
    const count = this.snapshot.markers.length;
    return Math.min(count - 1, Math.round((this.snapshot.percent / 100) * (count - 1)));
  }

  // Where the list is right now.
  metrics() {
    const list = this.listRef.current;
    if (!list) return { scrollTop: 0, maxScroll: 0, clientHeight: 0 };
    return { scrollTop: list.scrollTop, maxScroll: Minimap.maxScrollOf(list), clientHeight: list.clientHeight };
  }

  // Scrolls the list to top, as far as it goes, as your own scrolling does.
  private scrollTo(top: number) {
    this.position.pause();
    this.land(top);
  }

  // Puts the list at top, as far as it goes, and measures at once rather than at the scroll
  // event: a press on the minimap also focuses it, and the focus picks its tick from
  // where the list now is.
  private land(top: number) {
    const list = this.listRef.current;
    if (!list) return;
    list.scrollTop = Minimap.clamp(top, 0, Minimap.maxScrollOf(list));
    this.measure();
  }

  // Measures whenever the list, its content or the minimap changes size, until the
  // returned function is called.
  private watch() {
    const list = this.listRef.current;
    const content = this.contentRef.current;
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
    this.changes.notify();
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
    return list.scrollTop + ScrollPosition.promptInset(list) + Minimap.PARKED_PX;
  }

  private static maxScrollOf(list: HTMLElement) {
    return Math.max(0, list.scrollHeight - list.clientHeight);
  }

  private static clamp(value: number, low: number, high: number) {
    return Math.min(high, Math.max(low, value));
  }

  // The turn being read: the last whose message has reached the reading line, the first
  // before any has, the last at the end of the list.
  private static readingTurn(turns: TurnPlace[], readingLine: number, atEnd: boolean) {
    if (turns.length === 0) return -1;
    if (atEnd) return turns.length - 1;
    return Math.max(0, turns.findLastIndex(({ top }) => top <= readingLine));
  }
}
