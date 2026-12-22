import { useLayoutEffect, useRef, type RefObject } from 'react';

// Where a demo's conversation is scrolled to: its start while it's as it began, so a
// question asked in it shows from its top, and its end once a turn has come, as the chat
// keeps its own at the end while you read there (see FollowEnd in the app's message
// list). Only when a turn comes, so a pick in a question you scrolled to doesn't pull
// you away from it.
export class ConversationEnd {
  // Scrolls the conversation (ref) to its start or its end, by its latest turn (latest):
  // the start while it's the one it began with, and the end once another has come.
  static useKeptAtEnd(ref: RefObject<HTMLElement | null>, latest: string) {
    const first = useRef(latest);
    useLayoutEffect(() => {
      const conversation = ref.current;
      if (!conversation) return;
      conversation.scrollTop = latest === first.current ? 0 : conversation.scrollHeight;
    }, [latest]);
  }
}
