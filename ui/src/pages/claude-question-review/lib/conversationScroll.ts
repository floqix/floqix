import { useLayoutEffect, useRef, type RefObject } from 'react';

// Where a demo's conversation is scrolled to, as the chat scrolls its own (see FollowEnd
// in the app's message list): while the questions are as they began, your latest message
// 24px under the conversation's top, as the chat parks the message you've just sent, so
// what Claude asked shows under it; and once a turn has come, the end. Only when a turn
// comes, so a pick in a question you scrolled to doesn't pull you away from it.
export class ConversationScroll {
  // How far under the conversation's top your latest message sits, in px.
  private static readonly TURN_INSET = 24;

  // Scrolls the conversation (conversation) by its latest turn (latest): to your latest
  // message (turn) while it's the turn it began with, and to its end once another has
  // come.
  static useScrollFollowsTurns(conversation: RefObject<HTMLElement | null>, turn: RefObject<HTMLElement | null>, latest: string) {
    const first = useRef(latest);
    useLayoutEffect(() => {
      const list = conversation.current;
      const message = turn.current;
      if (!list || !message) return;
      if (latest !== first.current) {
        list.scrollTop = list.scrollHeight;
        return;
      }
      list.scrollTop += message.getBoundingClientRect().top - list.getBoundingClientRect().top - ConversationScroll.TURN_INSET;
    }, [latest]);
  }
}
