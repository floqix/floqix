// A key that you pressed, by a name that the hang log can have (see PageHangLog): what you type is
// yours, so a key that types a character is only that.
export class PressedKey {
  private static readonly CHARACTER = 'character';

  // The name of the key that event is of, as the browser has it, such as 'Enter' or 'ArrowUp', a
  // shortcut with its modifier, such as 'Ctrl+k', or else 'character'.
  static nameOf({ key, ctrlKey, metaKey, altKey }: { key: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean }) {
    if (/^[A-Z][A-Za-z0-9]+$/.test(key)) return key;
    // Ctrl and Alt together are AltGr on some keyboards, which types characters such as @.
    if (altKey || !(ctrlKey || metaKey)) return PressedKey.CHARACTER;
    return `${ctrlKey ? 'Ctrl' : 'Meta'}+${key}`;
  }
}
