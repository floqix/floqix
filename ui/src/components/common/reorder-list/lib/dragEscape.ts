import { useEffect } from 'react';

// Escape while an item of a ReorderList is dragged, which puts the item back and does
// nothing more: dnd-kit puts it back, but doesn't mark the key as taken when the pointer
// drags, so the chat on screen would stop Claude with it as well (see KeysPressedOutside).
export class DragEscape {
  // Marks Escape as taken while an item is dragged (dragging), before anything else hears
  // the key.
  static useDragEscape(dragging: boolean) {
    useEffect(() => {
      if (!dragging) return;
      window.addEventListener('keydown', DragEscape.take, { capture: true });
      return () => window.removeEventListener('keydown', DragEscape.take, { capture: true });
    }, [dragging]);
  }

  private static take(this: void, event: KeyboardEvent) {
    if (event.key === 'Escape') event.preventDefault();
  }
}
