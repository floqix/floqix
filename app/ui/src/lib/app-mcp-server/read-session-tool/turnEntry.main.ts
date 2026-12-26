// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: one thing in a turn of a session's conversation, as Claude reads it (see
// SessionTurn): something that was said, a note Claude wrote on the way to its answer, or a
// call of a tool.
export class TurnEntry {
  // How much of a call Claude is given, and how much it's given on each side of the words it
  // searches for, in characters.
  private static readonly MOST_OF_CALL = 300;
  private static readonly AROUND = 150;

  readonly kind: 'said' | 'note' | 'call';
  // What the text is, as Claude is told it, such as user for what you wrote; the text, whole;
  // and what Claude is told beside it, such as the files you attached.
  private readonly name: string;
  private readonly text: string;
  private readonly beside: object;

  private constructor(kind: 'said' | 'note' | 'call', name: string, text: string, beside: object) {
    this.kind = kind;
    this.name = name;
    this.text = text;
    this.beside = beside;
  }

  // Something that was said, by whoever name says.
  static said(name: string, text: string, beside: object = {}) {
    return new TurnEntry('said', name, text, beside);
  }

  // What Claude wrote between its tool calls.
  static note(text: string) {
    return new TurnEntry('note', 'claude', text, {});
  }

  // A call of a tool, in words, with how it ended, unless it did what it was called for (see
  // ToolCallWords).
  static call(text: string, state: string | undefined) {
    return new TurnEntry('call', 'tool', text, state === undefined ? {} : { state });
  }

  // The entry as Claude is given it, with at most so many characters of its text (most), and
  // how many are left out.
  shown(most: number) {
    const kept = this.kind === 'call' ? Math.min(most, TurnEntry.MOST_OF_CALL) : most;
    const leftOut = this.text.length - kept;
    return { [this.name]: this.text.slice(0, kept), ...(leftOut > 0 ? { charactersLeftOut: leftOut } : {}), ...this.beside };
  }

  // The text around the first place the entry has words, in capitals or not, or undefined
  // when it doesn't have them.
  around(words: string) {
    const at = this.text.toLowerCase().indexOf(words.toLowerCase());
    if (at === -1) return undefined;
    const from = Math.max(0, at - TurnEntry.AROUND);
    const to = Math.min(this.text.length, at + words.length + TurnEntry.AROUND);
    return { [this.name]: `${from > 0 ? '…' : ''}${this.text.slice(from, to)}${to < this.text.length ? '…' : ''}` };
  }
}
