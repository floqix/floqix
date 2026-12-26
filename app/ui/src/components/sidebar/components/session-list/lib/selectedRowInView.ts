import { useEffect, useRef } from 'react';

// Keeps the selected session's row in view in a list of sessions (see SessionList): as
// it's selected, such as a new one once the sidebar is longer than the window, and as the
// list shows, such as when its section or project opens to show it, the row scrolls just
// into view, if it isn't there already. The selected row is the one marked aria-current,
// as SidebarTab marks the session you're in.
export class SelectedRowInView {
  // A ref for the list, whose selected row, when it's in the list, is scrolled into view
  // as the list shows and each time the session selected (selectedId) changes.
  static useSelectedRowInView<T extends HTMLElement>(selectedId: number | null) {
    const listRef = useRef<T>(null);

    useEffect(() => {
      listRef.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
    }, [selectedId]);

    return listRef;
  }
}
