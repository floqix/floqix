// The name of an item in the sidebar: a tab, a project or a host.
export class ItemName {
  // The longest name an item takes, in characters, as long as a name you type in the
  // sidebar can be (see RenameField).
  private static readonly MAX_LENGTH = 100;

  // Text as an item's name, such as a message or a name /rename gave: on one line, and
  // truncated to MAX_LENGTH characters.
  static from(text: string) {
    return Array.from(text.replace(/\s+/g, ' ').trim()).slice(0, ItemName.MAX_LENGTH).join('');
  }
}
