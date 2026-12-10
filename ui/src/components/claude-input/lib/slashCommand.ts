export class SlashCommand {
  // Text that runs one of Claude Code's slash commands, such as /compact or /rename,
  // rather than saying something to the agent. A path such as /etc/hosts isn't one.
  private static readonly PATTERN = /^\/[\w:-]+(?:\s|$)/;

  // Whether a message (text) runs a slash command.
  static matches(text: string) {
    return SlashCommand.PATTERN.test(text.trim());
  }
}
