// What a command printed for a terminal, as text to show in the chat.
export class TerminalText {
  // Escape sequences a terminal reads as colours and cursor moves, which would show here as
  // clutter such as [0m.
  private static readonly ANSI = /\x1b\[[0-?]*[ -/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g;

  // What was printed (printed) without those.
  static withoutEscapes(printed: string) {
    return printed.replace(TerminalText.ANSI, '');
  }

  // The same, with every line break as \n, whichever way it was printed.
  static plain(printed: string) {
    return TerminalText.withoutEscapes(printed).replace(/\r\n?/g, '\n');
  }
}
