import { useEffect, useRef, type RefObject } from 'react';

// Where the focus goes as the card that asks you before Claude acts (PermissionPrompt)
// takes the text box's place, and as the box comes back once nothing waits on you, or the
// card over it that signs Claude in on a host goes (see SignInCard): each takes the focus
// only when nothing else has it, so a key pressed elsewhere still goes there.
export class PermissionPromptFocus {
  // Whether the card may take the focus as it comes: when nothing has it, or when what
  // had it went with the text box the card stands in for.
  static isFreeForCard(): boolean {
    const active = document.activeElement;
    return !active || active === document.body || !active.checkVisibility();
  }

  // Puts the cursor back in the box's text (textarea) once no card waits on you (asking
  // stops), unless the focus went somewhere else meanwhile: the card that went had it.
  static useReturnToBox(asking: boolean, textarea: RefObject<HTMLTextAreaElement | null>) {
    // Whether Claude waited on you as of the last render, to tell when it stops.
    const wasAsking = useRef(asking);
    useEffect(() => {
      const answered = wasAsking.current && !asking;
      wasAsking.current = asking;
      if (answered && PermissionPromptFocus.isNothingFocused()) textarea.current?.focus();
    }, [asking]);
  }

  private static isNothingFocused(): boolean {
    return !document.activeElement || document.activeElement === document.body;
  }
}
