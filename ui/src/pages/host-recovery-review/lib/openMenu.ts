// The menu that's open now, for a dialog that a choice in it opens, which gives focus back to
// the menu's button when it closes, as the choice itself is gone by then.
export class OpenMenu {
  static button(): HTMLElement | null {
    return document.querySelector<HTMLElement>('[aria-haspopup="menu"][data-state="open"]');
  }
}
