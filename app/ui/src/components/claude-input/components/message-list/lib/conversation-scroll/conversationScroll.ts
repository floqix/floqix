import { useRef, type createRef, type KeyboardEvent } from 'react';
import type { ChatMessage } from '@/lib/bridge';
import { EdgeFade } from './edgeFade';
import { ScrollPosition } from './scrollPosition';
import { Minimap } from './minimap';
import { PromptNavigation } from './prompt-navigation/promptNavigation';
import { ScrollKeys } from './scrollKeys';
import { TurnPlaces } from './turnPlaces';

// How the conversation scrolls, for MessageList, which puts its elements in the refs here and
// hands on what you do in the list:
//
// - While you're at the end, the list stays there as the conversation grows, with your latest
//   message near the top, and sending one brings you back (see ScrollPosition).
// - The minimap at its right edge is its scrollbar (minimap, which TurnMinimap draws).
// - The bar over it keeps your last message in view once it has scrolled away, and goes to
//   the ones before and after it (navigation, which LastPromptBar draws).
// - Its edges fade while there's more past them (see EdgeFade).
//
// One ConversationScroll is made by useConversationScroll for the list that calls it. What
// changes as you scroll is kept here rather than in MessageList's state, and read with the
// hooks below, so a scroll redraws what shows it and not every message.
export class ConversationScroll {
  // The scrolling element, the element inside it that holds the messages, and after that an
  // empty one, the room under the conversation that lets your latest message sit near the top
  // while the list is at its end. A message you sent carries data-turn-start.
  readonly listRef: ReturnType<typeof createRef<HTMLDivElement>>;
  readonly contentRef: ReturnType<typeof createRef<HTMLDivElement>>;
  readonly spacerRef: ReturnType<typeof createRef<HTMLDivElement>>;
  // What scrolls the list from its minimap, and what takes you to a message you sent.
  readonly minimap: Minimap;
  readonly navigation: PromptNavigation;
  private readonly position: ScrollPosition;
  private readonly fade: EdgeFade;

  private constructor(
    listRef: ReturnType<typeof createRef<HTMLDivElement>>,
    contentRef: ReturnType<typeof createRef<HTMLDivElement>>,
    spacerRef: ReturnType<typeof createRef<HTMLDivElement>>,
    parts: { position: ScrollPosition; minimap: Minimap; navigation: PromptNavigation; fade: EdgeFade },
  ) {
    this.listRef = listRef;
    this.contentRef = contentRef;
    this.spacerRef = spacerRef;
    this.position = parts.position;
    this.minimap = parts.minimap;
    this.navigation = parts.navigation;
    this.fade = parts.fade;
  }

  // The scrolling of the conversation whose messages are messages, for the list that calls it,
  // made once for it. live says whether Claude is working on a reply.
  static useConversationScroll(messages: ChatMessage[], live: boolean) {
    const listRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const spacerRef = useRef<HTMLDivElement>(null);
    const position = ScrollPosition.useScrollPosition(listRef, contentRef, spacerRef, messages, live);
    const turns = TurnPlaces.useTurnPlaces(listRef, contentRef);
    const minimap = Minimap.useTurnMinimap(listRef, contentRef, turns, position);
    const navigation = PromptNavigation.usePromptNavigation(listRef, contentRef, turns, position);
    const fade = EdgeFade.useEdgeFade(listRef, contentRef);
    const scroll = useRef<ConversationScroll>(null);
    scroll.current ??= new ConversationScroll(listRef, contentRef, spacerRef, { position, minimap, navigation, fade });
    return scroll.current;
  }

  // Whether to offer the way back to the latest message: while the list neither follows the
  // end nor is at it. Not following isn't enough, as the end can come to you, with nowhere to
  // jump.
  static useOffersLatest(scroll: ConversationScroll) {
    const following = ScrollPosition.useFollowing(scroll.position);
    const atEnd = Minimap.useAtEnd(scroll.minimap);
    return !following && !atEnd;
  }

  // What the minimap draws.
  static useMinimap(scroll: ConversationScroll) {
    return Minimap.useGeometry(scroll.minimap);
  }

  // The closest of your messages that has scrolled out of view above, by its index among
  // those you sent, or -1 when there's none, and what there is further down.
  static useNavigation(scroll: ConversationScroll) {
    return { previous: PromptNavigation.usePrevious(scroll.navigation), furtherDown: PromptNavigation.useFurtherDown(scroll.navigation) };
  }

  // The list scrolled (its onScroll).
  readonly scrolled = () => {
    this.position.scrolled();
    this.minimap.measure();
    this.navigation.measure();
    this.fade.sync();
  };

  // The browser finished a scroll (its onScrollEnd).
  readonly scrollEnded = () => {
    this.position.scrollEnded();
  };

  // You turned the wheel over the list, by deltaY. One that could take you up the
  // conversation lets the scroll it causes decide whether you stay at the end, and so do a
  // swipe and a key.
  wheeled(deltaY: number) {
    this.position.wheeled(deltaY);
  }

  // You swiped the list.
  readonly swiped = () => {
    this.position.pause();
  };

  // You pressed a key in the list (event).
  readonly keyPressed = (event: KeyboardEvent) => {
    if (ScrollKeys.scrollsUp(event)) this.position.pause();
  };

  // You opened more of the conversation, such as with "Show more" under a long message you
  // sent: the list stays where it is, rather than pull what you're opening away from you.
  stay() {
    this.position.release();
  }

  // Back to the latest message, as you asked.
  readonly jumpToLatest = () => {
    this.position.jumpToLatest();
  };
}
