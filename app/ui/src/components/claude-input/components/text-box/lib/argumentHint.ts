// What a slash command takes after its name, by the hint claude gives of it (see
// SlashCommand), such as <what to do>, [name] or <optional custom summarization
// instructions>, for the text box to know whether Enter can run the command as it is (see
// complete in TextBox).
export class ArgumentHint {
  // What a command needs is in angle brackets, and what it can do without in square ones,
  // but /compact's, in angle ones, says itself that it's optional.
  private static readonly NEEDED = /^<(?!optional\b)/i;

  // Whether the command that hint is of needs something after its name.
  static needsMore(hint: string) {
    return ArgumentHint.NEEDED.test(hint);
  }
}
