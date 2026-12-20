export class SlashCommand {
  // Text that runs one of Claude Code's slash commands, such as /compact or /rename,
  // rather than saying something to the agent. A path such as /etc/hosts isn't one.
  private static readonly PATTERN = /^\/[\w:-]+(?:\s|$)/;

  // Claude Code's /rename, which names the session: as you say, or as it makes up.
  private static readonly RENAME = /^\/rename(?:\s|$)/;

  // Whether a message (text) runs a slash command.
  static matches(text: string) {
    return SlashCommand.PATTERN.test(text.trim());
  }

  // Whether a message (text) runs /rename.
  static isRename(text: string) {
    return SlashCommand.RENAME.test(text.trim());
  }
}
