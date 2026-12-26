import type { KeyboardEvent } from 'react';

// The keys that scroll the conversation as the browser scrolls a list with them, so
// MessageList can tell when one is about to take you up it.
export class ScrollKeys {
  // What takes the keys pressed in it for itself rather than scrolling the list: a field
  // to type in, or a menu.
  private static readonly TAKES_KEYS = 'input, textarea, select, [contenteditable], [role="menu"]';

  // Whether a key pressed in the conversation (event) could take it up: the up arrow,
  // Page Up, Home, or Shift and Space. Not one typed into something in it.
  static scrollsUp(event: KeyboardEvent) {
    if (event.target instanceof Element && event.target.closest(ScrollKeys.TAKES_KEYS)) return false;
    const up = event.key === 'ArrowUp' || event.key === 'PageUp' || event.key === 'Home';
    return up || (event.key === ' ' && event.shiftKey);
  }
}
