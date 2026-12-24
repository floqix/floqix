import { useState } from 'react';

// Puts the cursor at the end of a task's description, so you can type on at once: as the
// page opens, when that's where it starts, and as you go on from the name with Enter.
//
// Each page has one, made by useDescriptionCursor, whose ref goes on the description's
// field.
export class DescriptionCursor {
  private field: HTMLTextAreaElement | null = null;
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

  // The ref of the description's field.
  readonly ref = (field: HTMLTextAreaElement | null) => {
    this.field = field;
    if (this.startsHere) this.toEnd();
  };

  // The page stays where it is, with the task's name in view, however far down a long
  // description ends; the first key scrolls to the cursor.
  toEnd() {
    if (!this.field) return;
    this.field.focus({ preventScroll: true });
    this.field.setSelectionRange(this.field.value.length, this.field.value.length);
  }
}
