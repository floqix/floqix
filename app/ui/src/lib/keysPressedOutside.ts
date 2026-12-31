import { useEffect, useEffectEvent, useRef, type createRef } from 'react';

// The keys pressed while the keyboard focus is outside the part of the page that they work
// in: the chat on screen (ClaudeInput), a side panel that covers what it's about
// (SidePanel), or a page that Escape goes back from, such as a project's (ProjectPage). The
// focus is then on the row in the sidebar you've just clicked, or on nothing, as after a
// click on a queued message or once the button you pressed has gone. The page sends such a
// key to what has the focus, never to that part, so the part takes it from the window here,
// and its keys, such as Escape, work wherever you clicked last.
//
// A key stays with what it's typed in or meant for: a text field, a dialog or a menu, and
// anything that took it for itself (defaultPrevented), which the part's handler checks.
export class KeysPressedOutside {
  private static readonly KEEPS_ITS_KEYS = 'input, textarea, select, [contenteditable], [role="dialog"], [role="menu"]';

  // Calls onKeyDown with each such key while the part takes them (active), as the chat does
  // while it's on screen. The ref it returns goes on the part's element, whose own keys the
  // part hears by itself.
  static useKeysPressedOutside<Part extends HTMLElement>(active: boolean, onKeyDown: (event: KeyboardEvent) => void) {
    const part = useRef<Part>(null);
    const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
      if (!KeysPressedOutside.staysThere(part, event)) onKeyDown(event);
    });

    useEffect(() => {
      if (!active) return;
      const listener = (event: KeyboardEvent) => handleKeyDown(event);
      window.addEventListener('keydown', listener);
      return () => window.removeEventListener('keydown', listener);
    }, [active]);

    return part;
  }

  // Whether a key's target is in the part (the ref on its element), or in something that
  // keeps its keys.
  private static staysThere(part: ReturnType<typeof createRef<HTMLElement>>, { target }: KeyboardEvent) {
    if (!(target instanceof Element)) return false;
    return Boolean(part.current?.contains(target)) || target.closest(KeysPressedOutside.KEEPS_ITS_KEYS) !== null;
  }
}
