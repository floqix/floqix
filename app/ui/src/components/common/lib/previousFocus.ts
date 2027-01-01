import { useLayoutEffect, useRef, useState } from 'react';

// What had the focus before something took it, which gets it back as that goes: a Dialog that
// closes, or a project's page that you go back from (see ProjectPage). That's the control that
// had the keyboard's focus as it opened, or else what the dialog was told, and when neither is
// on screen any more, the text box of the chat that is.
export class PreviousFocus {
  // The control that had keyboard focus as it opened, while there was one.
  private returnTo?: HTMLElement;

  // What had the focus before the Dialog that calls it, made once for it. Each time the dialog
  // opens (open), before it takes focus, a control reached with the keyboard is noted, to get
  // focus back. One that was clicked isn't, as its tooltip would show.
  static useDialogFocus(open: boolean) {
    const made = useRef<PreviousFocus>(null);
    made.current ??= new PreviousFocus();
    const focus = made.current;

    useLayoutEffect(() => {
      if (open) focus.noteKeyboardFocus();
    }, [open]);

    return focus;
  }

  // What had it before the page that calls it, noted once, as the page is first drawn. An effect
  // would note it again each time the page shows from under another one.
  static usePageFocus() {
    const [focus] = useState(() => PreviousFocus.fromPage());
    return focus;
  }

  // Puts the cursor in the text box of the chat on screen, if there's one.
  static focusPrompt() {
    PreviousFocus.shownPrompt()?.focus();
  }

  // Gives focus back: to first while it's on screen, then to what had keyboard focus as this opened,
  // or else to fallback, and when none of them is on screen, to the text box of the chat that is.
  giveBack(first?: HTMLElement, fallback?: HTMLElement) {
    const back = [first, this.returnTo, fallback].find((element) => element?.checkVisibility());
    if (back) back.focus();
    else PreviousFocus.focusPrompt();
  }

  // As a page opens from a row of a menu, the row goes with the menu, so it's the button that opened
  // the menu that's noted, unless the row was clicked. The row under the pointer has the focus too,
  // and shows it when the menu took it from a text box, so one with the pointer on it was clicked.
  private static fromPage() {
    const focus = new PreviousFocus();
    focus.noteKeyboardFocus();
    const row = focus.returnTo?.closest('[role="menuitem"]');
    if (row) focus.returnTo = row.matches(':hover') ? undefined : PreviousFocus.openerOf(row);
    return focus;
  }

  // The button that opened the menu that row is in.
  private static openerOf(row: Element) {
    const menu = row.closest('[role="menu"]');
    return document.getElementById(menu?.getAttribute('aria-labelledby') ?? '') ?? undefined;
  }

  private noteKeyboardFocus() {
    const active = document.activeElement;
    this.returnTo = active instanceof HTMLElement && active.matches(':focus-visible') ? active : undefined;
  }

  // The text box of the chat on screen, as TextBox labels it.
  private static shownPrompt() {
    return Array.from(document.querySelectorAll<HTMLTextAreaElement>('textarea[aria-label="Prompt"]')).find((box) => box.checkVisibility());
  }
}
