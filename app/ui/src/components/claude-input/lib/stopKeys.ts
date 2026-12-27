// The key presses that stop Claude while it works: Escape, as in Claude Code, or Ctrl+C,
// as in a terminal, which the user asked for. The chat stops Claude with either (see
// handleKeyDown in ClaudeInput.tsx), and the prompt that asks you before Claude acts
// denies with either, which stops Claude there (see PermissionPrompt), as does the change
// it asks about in the side panel (see ChangeView).
//
// Escape doesn't count with Alt, Ctrl or Cmd held. Ctrl+C doesn't with Alt, Shift or Cmd
// held, so not as AltGr+C, which Windows reports as Ctrl and Alt, nor while text is
// selected, as it then copies the text, as in a terminal. It's the Ctrl key on every
// system, as a terminal's is: on a Mac, Cmd+C only copies. Neither counts as it ends an
// input method's composition.
export class StopKeys {
  // Whether a key press is one that stops Claude (see above).
  static isStopKey(event: KeyboardEvent): boolean {
    if (event.isComposing) return false;
    if (event.key === 'Escape') return !event.altKey && !event.ctrlKey && !event.metaKey;
    if (!event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return false;
    return StopKeys.isC(event) && !StopKeys.hasSelection(event.target);
  }

  // Whether the key pressed is C: the one that types c, or on a keyboard whose letters
  // aren't Latin, such as Persian or Russian, the one in C's place on an English keyboard,
  // which is the one that copies there.
  private static isC(event: KeyboardEvent) {
    const key = event.key.toLowerCase();
    return /^[a-z]$/.test(key) ? key === 'c' : event.code === 'KeyC';
  }

  // Whether text is selected where Ctrl+C would copy it from: in a field the key went to,
  // such as the text box, the field's own selection, and anywhere else, the page's.
  private static hasSelection(target: KeyboardEvent['target']) {
    if ((target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement) && target.selectionStart !== null) {
      return target.selectionStart !== target.selectionEnd;
    }
    return window.getSelection()?.isCollapsed === false;
  }
}
