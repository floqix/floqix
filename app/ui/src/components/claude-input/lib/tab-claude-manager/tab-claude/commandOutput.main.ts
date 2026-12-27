// Runs in the main process (see the top of main.ts): what a command claude runs in the
// background has printed, as claude reads the end of it for the app (see TabClaude.taskOutput in
// tabClaude.main.ts), as the line under its step shows it. It needs nothing of Electron's, so the
// test beside it can load it.
export class CommandOutput {
  // The escape sequences a terminal reads as colours and cursor moves, which would show
  // as clutter such as [0m.
  private static readonly ANSI = /\x1b\[[0-?]*[ -/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g;

  // How much of a line is kept, in characters: more than a line under a step shows.
  private static readonly MAX_LINE = 300;

  // The last line of text that isn't blank, without its colour codes, and of a line a
  // progress bar rewrote with carriage returns, only its last state, cut to MAX_LINE
  // characters; or none when it has printed nothing.
  static lastLine(text: string) {
    const lines = text.replace(CommandOutput.ANSI, '').split(/\r?\n/);
    const line = lines
      .findLast((each) => each.trim() !== '')
      ?.split('\r')
      .findLast((state) => state.trim() !== '')
      ?.trim();
    if (!line) return undefined;
    return line.length > CommandOutput.MAX_LINE ? `${line.slice(0, CommandOutput.MAX_LINE)}…` : line;
  }
}
