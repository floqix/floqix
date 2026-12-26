// What a terminal shows of what a program prints to it.
export class TerminalText {
  // The codes that colour the text and move the cursor, as ECMA-48 has them.
  private static readonly CODES = /\u001b\[[0-9;?]*[A-Za-z]/g;

  // The last line of printed that isn't empty, as it's left once it's done: a program goes
  // back to a line's start (\r) to write over it, as curl does with its progress.
  static lastLine(printed: string) {
    const lines = printed.replace(TerminalText.CODES, '').split('\n');
    return lines.map((line) => line.replace(/\r+$/, '').split('\r').at(-1)?.trim() ?? '').findLast(Boolean) ?? '';
  }
}
