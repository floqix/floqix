import { useEffect, useLayoutEffect, useState, useSyncExternalStore, type RefObject } from 'react';

// Where the change Claude asks to make is in the conversation's scroll: whether any of it is in
// view, and the way back to it.
export class ChangeInView {
  // The room over the change once the conversation is at it, in px, which leaves the end of what
  // Claude wrote before it in view.
  private static readonly ROOM_ABOVE = 40;

  // The conversation, which scrolls, and the change in it.
  readonly conversation: RefObject<HTMLDivElement | null> = { current: null };
  readonly change: RefObject<HTMLDivElement | null> = { current: null };

  private inView = true;
  private readonly listeners = new Set<() => void>();

  // A ChangeInView for the component that calls it, made once for it, with the conversation at
  // the start of the change as it comes, so a long one is read from its top.
  static useChangeInView() {
    const [view] = useState(() => new ChangeInView());
    useLayoutEffect(() => view.scrollTo('instant'), [view]);
    useEffect(() => view.watch(), [view]);
    useSyncExternalStore(view.subscribe, view.isInView);
    return view;
  }

  readonly isInView = () => this.inView;

  // Scrolls the conversation back to the start of the change.
  readonly show = () => {
    this.scrollTo(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
  };

  private scrollTo(behavior: ScrollBehavior) {
    const conversation = this.conversation.current;
    const change = this.change.current;
    if (!conversation || !change) return;
    const below = change.getBoundingClientRect().top - conversation.getBoundingClientRect().top;
    conversation.scrollTo({ top: conversation.scrollTop + below - ChangeInView.ROOM_ABOVE, behavior });
  }

  // Follows whether the change is in view, until the function it hands back is called.
  private watch() {
    const change = this.change.current;
    if (!change) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        this.inView = entry.isIntersecting;
        for (const listener of this.listeners) listener();
      },
      { root: this.conversation.current, rootMargin: '-24px 0px' },
    );
    observer.observe(change);
    return () => observer.disconnect();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}
