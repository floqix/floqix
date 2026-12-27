import type { RefObject } from 'react';

// The refs MessageList puts the conversation's elements in (see ConversationScroll): the
// scrolling element (listRef), the element inside it that holds the messages (contentRef),
// and after that an empty one, the room under the conversation that lets your latest
// message sit near the top while the list is at its end (spacerRef).
export interface ConversationRefs {
  readonly listRef: RefObject<HTMLDivElement | null>;
  readonly contentRef: RefObject<HTMLDivElement | null>;
  readonly spacerRef: RefObject<HTMLDivElement | null>;
}
