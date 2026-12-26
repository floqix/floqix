import { useState } from 'react';

// Puts the cursor at the end of a task's description, so you can type on at once: as the
// page opens, when that's where it starts, and as you go on from the name with Enter.
//
// Each page has one, made by useDescriptionCursor, which the description hands its field
// once it has written what the task holds in it (see DescriptionEditor).
export class DescriptionCursor {
  private field: HTMLElement | null = null;
  private readonly startsHere: boolean;

  private constructor(startsHere: boolean) {
    this.startsHere = startsHere;
  }

  // The one for the page that calls it, made once, with whether the cursor starts in the
  // description (startsHere) as the page opens: naming a task later leaves it where it is.
  static useDescriptionCursor(startsHere: boolean) {
    const [cursor] = useState(() => new DescriptionCursor(startsHere));
    return cursor;
  }

  // The description's field, once it holds what the task does.
  readonly ref = (field: HTMLElement | null) => {
    this.field = field;
    if (this.startsHere) this.toEnd();
  };

  // The page stays where it is, with the task's name in view, however far down a long
  // description ends; the first key scrolls to the cursor.
  toEnd() {
    if (!this.field) return;
    this.field.focus({ preventScroll: true });
    const end = document.createRange();
    end.selectNodeContents(this.field);
    end.collapse(false);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(end);
  }
}
