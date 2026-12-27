import { useRef, type createRef } from 'react';
import type { TurnPlace } from './interfaces/TurnPlace';

// Where the messages you sent are in the conversation's list, in order. Each starts a
// turn: it carries data-turn-start, and it and the elements after it, up to the next one,
// make its turn.
//
// Finding them reads the layout of every message, so they're kept until the conversation
// changes. One TurnPlaces finds them in one list, made by useTurnPlaces for the component
// that calls it.
export class TurnPlaces {
  private readonly listRef: ReturnType<typeof createRef<HTMLElement>>;
  private readonly contentRef: ReturnType<typeof createRef<HTMLElement>>;
  private places: TurnPlace[] = [];
  // The size of the conversation the places were found at (see sizeOf).
  private foundAt = '';

  private constructor(listRef: ReturnType<typeof createRef<HTMLElement>>, contentRef: ReturnType<typeof createRef<HTMLElement>>) {
    this.listRef = listRef;
    this.contentRef = contentRef;
  }

  // The places in a list, for the component that calls it, made once for it. listRef is
  // the scrolling element and contentRef the element inside it that holds the messages.
  static useTurnPlaces(listRef: ReturnType<typeof createRef<HTMLElement>>, contentRef: ReturnType<typeof createRef<HTMLElement>>) {
    const turns = useRef<TurnPlaces>(null);
    turns.current ??= new TurnPlaces(
      listRef,
      contentRef,
    );
    return turns.current;
  }

  // Each message's place, found again only when the conversation has changed: its height,
  // its width or how many elements it holds.
  all() {
    const list = this.listRef.current;
    const content = this.contentRef.current;
    if (!list || !content) return [];
    const size = TurnPlaces.sizeOf(list, content);
    if (size !== this.foundAt) {
      this.foundAt = size;
      this.places = TurnPlaces.find(content);
    }
    return this.places;
  }

  // Each message's place found afresh, so a press takes you to where a message is now,
  // whatever has changed size since they were last found.
  afresh() {
    this.foundAt = '';
    return this.all();
  }

  private static sizeOf(list: HTMLElement, content: HTMLElement) {
    return `${list.scrollHeight}x${list.clientWidth}x${content.childElementCount}`;
  }

  // Layout offsets, which a message still rising into place doesn't change. The last thing
  // in a message is the row with its time, and before it what you sent (see UserMessage).
  private static find(content: HTMLElement) {
    const places: TurnPlace[] = [];
    for (const message of content.children) {
      if (!(message instanceof HTMLElement) || !message.hasAttribute('data-turn-start')) continue;
      const sent = message.lastElementChild?.previousElementSibling;
      const last = sent instanceof HTMLElement ? sent : message;
      places.push({ top: content.offsetTop + message.offsetTop, bottom: content.offsetTop + last.offsetTop + last.offsetHeight });
    }
    return places;
  }
}
