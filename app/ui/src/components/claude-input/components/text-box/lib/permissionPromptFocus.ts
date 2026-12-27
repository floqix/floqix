import { useEffect, useRef, type createRef } from 'react';

// Where the focus goes as the card that asks you before Claude acts (PermissionPrompt)
// takes the text box's place, and as the box comes back once nothing waits on you, or what
// is over it goes, the card that signs Claude in on a host (see SignInCard), the row of a
// session that waits its turn (see WaitingRow) or the side panel in the chat's place (see
// ChatSidePanel): each takes the focus only when nothing else has it, so a key pressed
// elsewhere still goes there.
export class PermissionPromptFocus {
  // Whether the card may take the focus as it comes: when nothing has it, or when what
  // had it went with the text box the card stands in for.
  static isFreeForCard(): boolean {
    const active = document.activeElement;
    return !active || active === document.body || !active.checkVisibility();
  }

  // Puts the cursor back in the box's text (textarea) once the card or the row, which shows
  // while showing, has gone, unless the focus went somewhere else meanwhile: what went had
  // it.
  static useReturnToBox(showing: boolean, textarea: ReturnType<typeof createRef<HTMLTextAreaElement>>) {
    // Whether it showed as of the last render, to tell when it goes.
    const wasShowing = useRef(showing);
    useEffect(() => {
      const gone = wasShowing.current && !showing;
      wasShowing.current = showing;
      if (gone && PermissionPromptFocus.isNothingFocused()) textarea.current?.focus();
    }, [showing]);
  }

  private static isNothingFocused(): boolean {
    return !document.activeElement || document.activeElement === document.body;
  }
}
