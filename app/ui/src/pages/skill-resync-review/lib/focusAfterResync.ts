// Where the keyboard focus goes once a Resync button has been pressed: the button goes as its
// work is done, and the focus with it. So it moves to the part of the page that the button acts
// on, marked data-sync-area, such as the project's line, from where Tab goes on.
export class FocusAfterResync {
  static keep(button: HTMLElement) {
    const area = button.closest('[data-sync-area]');
    if (area instanceof HTMLElement) area.focus({ preventScroll: true });
  }
}
