import { useEffect, useEffectEvent, useRef, type RefObject } from 'react';

// The keys pressed while the keyboard focus is outside the chat on screen: on the session's
// row in the sidebar you've just clicked, or on nothing, as after a click on a queued
// message or once the button you pressed has gone. The page sends such a key to what has
// the focus, never to the chat, so the chat takes it from the window here, and its keys,
// such as Escape, work wherever you clicked last.
//
// A key stays with what it's typed in or meant for: a text field, a dialog or a menu, and
// anything that took it for itself (defaultPrevented), which the chat's handler checks.
export class KeysOutsideChat {
  private static readonly KEEPS_ITS_KEYS = 'input, textarea, select, [contenteditable], [role="dialog"], [role="menu"]';

  // Calls onKeyDown with each such key while the chat is on screen (active). The ref it
  // returns goes on the chat's element, whose own keys the chat hears by itself.
  static useKeysOutsideChat(active: boolean, onKeyDown: (event: KeyboardEvent) => void): RefObject<HTMLDivElement | null> {
    const chat = useRef<HTMLDivElement>(null);
    const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
      if (!KeysOutsideChat.staysThere(chat.current, event.target)) onKeyDown(event);
    });

    useEffect(() => {
      if (!active) return;
      const listener = (event: KeyboardEvent) => handleKeyDown(event);
      window.addEventListener('keydown', listener);
      return () => window.removeEventListener('keydown', listener);
    }, [active]);

    return chat;
  }

  // Whether a key's target is in the chat, or in something that keeps its keys.
  private static staysThere(chat: HTMLElement | null, target: EventTarget | null) {
    if (!(target instanceof Element)) return false;
    return Boolean(chat?.contains(target)) || target.closest(KeysOutsideChat.KEEPS_ITS_KEYS) !== null;
  }
}
