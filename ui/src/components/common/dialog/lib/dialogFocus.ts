import { useLayoutEffect, useRef } from 'react';

// Where focus goes back to when a Dialog closes: what had keyboard focus when it opened,
// or else what the dialog was told, and when that's gone too, the text box of the chat on
// screen.
export class DialogFocus {
  // The control that had keyboard focus as the dialog opened, or null.
  private returnTo: HTMLElement | null = null;

  // The focus of the Dialog that calls it, made once for it. Each time the dialog opens
  // (open), before it takes focus, a control reached with the keyboard is noted, to get
  // focus back. One that was clicked isn't, as its tooltip would show.
  static useDialogFocus(open: boolean) {
    const focus = useRef<DialogFocus | null>(null);
    focus.current ??= new DialogFocus();

    useLayoutEffect(() => {
      if (!open) return;
      focus.current?.noteKeyboardFocus();
    }, [open]);

    return focus.current;
  }

  // Gives focus back as the dialog closes: to first while it's there, then, unless
  // toPrompt, to what had keyboard focus as the dialog opened, or else to fallback, and
  // when none of them is there, to the text box of the chat on screen.
  giveBack(first: HTMLElement | null | undefined, fallback: HTMLElement | null | undefined, toPrompt: boolean) {
    const back = [first, ...(toPrompt ? [] : [this.returnTo, fallback])].find((element) => element?.isConnected);
    (back ?? DialogFocus.shownPrompt())?.focus();
  }

  private noteKeyboardFocus() {
    const active = document.activeElement;
    this.returnTo = active instanceof HTMLElement && active.matches(':focus-visible') ? active : null;
  }

  // The text box of the chat on screen, as TextBox labels it.
  private static shownPrompt() {
    return Array.from(document.querySelectorAll<HTMLTextAreaElement>('textarea[aria-label="Prompt"]')).find((box) => box.checkVisibility());
  }
}
