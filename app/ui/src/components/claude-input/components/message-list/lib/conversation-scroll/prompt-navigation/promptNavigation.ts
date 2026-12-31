import { useLayoutEffect, useRef, type createRef } from 'react';
import { ChangeNotifier } from '@/lib/changeNotifier';
import { ScrollPosition } from '../scrollPosition';
import type { TurnPlaces } from '../turnPlaces';
import { EndFurtherDown } from './further-down/endFurtherDown';
import type { FurtherDown } from './further-down/furtherDown';
import { MessageFurtherDown } from './further-down/messageFurtherDown';
import { NothingFurtherDown } from './further-down/nothingFurtherDown';
import { NearestTurn } from './nearestTurn';

// Which of the messages you sent come before and after what the conversation shows, for
// the bar over it that keeps your last one in view (LastPromptBar), and what takes you to
// them.
//
// - The previous one is the closest that has gone out of view above. As you go to it, it
//   comes back into view, and the one before it takes its place, so going to the previous
//   one again and again takes you up the conversation, message by message.
// - The next one is the closest under where going to a message puts it (see
//   ScrollPosition.goTo), whether it's in view or not. After the last one comes the
//   conversation's end.
// - While the list glides, they're the ones there will be where it lands, so a second
//   click goes one further, and the bar goes straight to the message it will show rather
//   than through each one on the way.
//
// One PromptNavigation watches one list, made by usePromptNavigation for the component
// that calls it. It's measured again on every scroll (measure), and read with usePrevious
// and useFurtherDown.
export class PromptNavigation {
  // One of each, so a measure that finds the same as the last is told by identity.
  private static readonly MESSAGE = new MessageFurtherDown();
  private static readonly END = new EndFurtherDown();
  private static readonly NOTHING = new NothingFurtherDown();

  private readonly listRef: ReturnType<typeof createRef<HTMLElement>>;
  // Where the messages you sent are in the list, and what moves it.
  private readonly turns: TurnPlaces;
  private readonly position: ScrollPosition;
  private readonly changes = new ChangeNotifier();
  private previous = -1;
  private furtherDown: FurtherDown = PromptNavigation.NOTHING;

  private constructor(listRef: ReturnType<typeof createRef<HTMLElement>>, turns: TurnPlaces, position: ScrollPosition) {
    this.listRef = listRef;
    this.turns = turns;
    this.position = position;
  }

  // The navigation of a conversation's list, for the component that calls it, made once
  // for it. listRef is the scrolling element, contentRef the element inside it that holds
  // the messages, turns where those you sent are, and position where the list is scrolled to.
  static usePromptNavigation(
    listRef: ReturnType<typeof createRef<HTMLElement>>,
    contentRef: ReturnType<typeof createRef<HTMLElement>>,
    turns: TurnPlaces,
    position: ScrollPosition,
  ) {
    const navigation = useRef<PromptNavigation>(null);
    navigation.current ??= new PromptNavigation(listRef, turns, position);

    // While the list is shown: in a hidden tab React stops its effects.
    useLayoutEffect(
      () => navigation.current?.watch(contentRef),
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
    const list = this.listRef.current;
    // Not shown, as in a hidden tab: nothing to measure.
    if (!list || list.clientHeight === 0) return;
    const previous = NearestTurn.above(this.turns.all(), this.position.headedFor());
    const furtherDown = this.findFurtherDown(list);
    if (previous === this.previous && furtherDown === this.furtherDown) return;
    this.previous = previous;
    this.furtherDown = furtherDown;
    this.changes.notify();
  };

  // To the previous message.
  goToPrevious() {
    const places = this.turns.afresh();
    const previous = NearestTurn.above(places, this.position.headedFor());
    if (previous !== -1) this.position.goTo(places[previous].top);
    this.measure();
  }

  // To the next message, or after the last one, to the end.
  goToNext() {
    const list = this.listRef.current;
    if (!list) return;
    const places = this.turns.afresh();
    const next = NearestTurn.below(places, this.landingLine(list));
    if (next === -1) this.position.jumpToLatest();
    else this.position.goTo(places[next].top);
    this.measure();
  }

  // Scrolls the list on by px, up when it's less than 0, as your own scrolling, for the
  // wheel over the bar.
  scrollBy(px: number) {
    const list = this.listRef.current;
    if (!list) return;
    this.position.pause();
    list.scrollTop += px;
  }

  // Measures whenever the list or its content changes size, until the returned function is
  // called.
  private watch(contentRef: ReturnType<typeof createRef<HTMLElement>>) {
    const list = this.listRef.current;
    const content = contentRef.current;
    if (!list || !content) return;
    const observer = new ResizeObserver(this.measure);
    observer.observe(list);
    observer.observe(content);
    return () => observer.disconnect();
  }

  private findFurtherDown(list: HTMLElement): FurtherDown {
    if (this.position.atEnd()) return PromptNavigation.NOTHING;
    return NearestTurn.below(this.turns.all(), this.landingLine(list)) === -1 ? PromptNavigation.END : PromptNavigation.MESSAGE;
  }

  // Where going to a message puts it, in what the list scrolls, with the list where it is,
  // or where it's going.
  private landingLine(list: HTMLElement) {
    return this.position.headedFor() + ScrollPosition.promptInset(list);
  }
}
