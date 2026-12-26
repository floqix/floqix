import { useLayoutEffect, useRef, type RefObject } from 'react';
import { ChangeNotifier } from '@/lib/changeNotifier';
import { FollowEnd } from '../followEnd';
import type { TurnPlaces } from '../turnPlaces';
import { NearestTurn } from './nearestTurn';

// What there is further down the conversation from where you're reading: another message
// you sent, only the rest of it, down to its end, or nothing, at the end.
export type FurtherDown = 'message' | 'end' | 'nothing';

// Which of the messages you sent come before and after what the conversation shows, for
// the bar over it that keeps your last one in view (LastPromptBar), and what takes you to
// them.
//
// - The previous one is the closest that has gone out of view above. As you go to it, it
//   comes back into view, and the one before it takes its place, so going to the previous
//   one again and again takes you up the conversation, message by message.
// - The next one is the closest under where going to a message puts it (see
//   FollowEnd.goTo), whether it's in view or not. After the last one comes the
//   conversation's end.
// - While the list glides, they're the ones there will be where it lands, so a second
//   click goes one further, and the bar goes straight to the message it will show rather
//   than through each one on the way.
//
// One PromptNavigation watches one list, made by usePromptNavigation for the component
// that calls it, which calls measure as the list scrolls. LastPromptBar reads it with
// usePrevious and useFurtherDown.
export class PromptNavigation {
  private readonly getList: () => HTMLElement | null;
  // Where the messages you sent are in the list, and what moves it.
  private readonly turns: TurnPlaces;
  private readonly follow: FollowEnd;
  private readonly changes = new ChangeNotifier();
  private previous = -1;
  private furtherDown: FurtherDown = 'nothing';

  private constructor(getList: () => HTMLElement | null, turns: TurnPlaces, follow: FollowEnd) {
    this.getList = getList;
    this.turns = turns;
    this.follow = follow;
  }

  // The navigation of a conversation's list, for the component that calls it, made once
  // for it. listRef is the scrolling element, contentRef the element inside it that holds
  // the messages, turns where those you sent are, and follow what moves the list.
  static usePromptNavigation(
    listRef: RefObject<HTMLElement | null>,
    contentRef: RefObject<HTMLElement | null>,
    turns: TurnPlaces,
    follow: FollowEnd,
  ) {
    const navigation = useRef<PromptNavigation | null>(null);
    navigation.current ??= new PromptNavigation(() => listRef.current, turns, follow);

    // While the list is shown: in a hidden tab React stops its effects.
    useLayoutEffect(
      () => navigation.current?.watch(listRef.current, contentRef.current),
      [listRef, contentRef],
    );

    return navigation.current;
  }

  // The previous message, by its index among those you sent, or -1 when there's none, for
  // the component that calls it, drawn again when it's another one.
  static usePrevious(navigation: PromptNavigation) {
    return ChangeNotifier.useValue(navigation.changes, () => navigation.previous);
  }

  // What there is further down, for the component that calls it, drawn again when that
  // changes.
  static useFurtherDown(navigation: PromptNavigation) {
    return ChangeNotifier.useValue(navigation.changes, () => navigation.furtherDown);
  }

  // Finds the messages before and after what the list shows, and tells its readers when
  // they've changed.
  readonly measure = () => {
    const list = this.getList();
    // Not shown, as in a hidden tab: nothing to measure.
    if (!list || list.clientHeight === 0) return;
    const previous = NearestTurn.above(this.turns.all(), this.follow.headedFor());
    const furtherDown = this.findFurtherDown(list);
    if (previous === this.previous && furtherDown === this.furtherDown) return;
    this.previous = previous;
    this.furtherDown = furtherDown;
    this.changes.notify();
  };

  // To the previous message.
  goToPrevious() {
    const places = this.turns.afresh();
    const previous = NearestTurn.above(places, this.follow.headedFor());
    if (previous !== -1) this.follow.goTo(places[previous].top);
    this.measure();
  }

  // To the next message, or after the last one, to the end.
  goToNext() {
    const list = this.getList();
    if (!list) return;
    const places = this.turns.afresh();
    const next = NearestTurn.below(places, this.landingLine(list));
    if (next === -1) this.follow.jumpToLatest();
    else this.follow.goTo(places[next].top);
    this.measure();
  }

  // Scrolls the list on by px, up when it's less than 0, as your own scrolling, for the
  // wheel over the bar.
  scrollBy(px: number) {
    const list = this.getList();
    if (!list) return;
    this.follow.pause();
    list.scrollTop += px;
  }

  // Measures whenever the list or its content changes size, until the returned function is
  // called.
  private watch(list: HTMLElement | null, content: HTMLElement | null) {
    if (!list || !content) return;
    const observer = new ResizeObserver(this.measure);
    observer.observe(list);
    observer.observe(content);
    return () => observer.disconnect();
  }

  private findFurtherDown(list: HTMLElement): FurtherDown {
    if (this.follow.atEnd()) return 'nothing';
    return NearestTurn.below(this.turns.all(), this.landingLine(list)) === -1 ? 'end' : 'message';
  }

  // Where going to a message puts it, in what the list scrolls, with the list where it is,
  // or where it's going.
  private landingLine(list: HTMLElement) {
    return this.follow.headedFor() + FollowEnd.promptInset(list);
  }
}
