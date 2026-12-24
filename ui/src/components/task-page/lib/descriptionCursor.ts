// Puts the cursor at the end of a task's description as its page opens, so you can type on
// at once, and so the page, whose fields have no box, shows that it can be edited.
export class DescriptionCursor {
  // The ref of the description's field, as <textarea ref={DescriptionCursor.ref}>. The page
  // stays at its top, with the task's name in view, however far down a long description
  // ends; the first key scrolls to the cursor.
  static ref(description: HTMLTextAreaElement | null) {
    if (!description) return;
    description.focus({ preventScroll: true });
    description.setSelectionRange(description.value.length, description.value.length);
  }
}
