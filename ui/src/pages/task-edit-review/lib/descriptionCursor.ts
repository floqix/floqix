// Puts the cursor at the end of a task's description as the task opens on its page, so
// you can type at once, and so the page, whose fields have no boxes, shows that it can be
// edited. A new task, whose page opens with the cursor in its name, keeps it there.
export class DescriptionCursor {
  // The ref of the element the task's page is in, made afresh for each task opened, as
  // <div key={task.id} ref={DescriptionCursor.ref}>.
  static ref(element: HTMLElement | null) {
    const description = element?.querySelector('textarea');
    if (!element || !description || element.contains(document.activeElement)) return;
    description.focus({ preventScroll: true });
    description.setSelectionRange(description.value.length, description.value.length);
  }
}
