// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: text read a line at a time as it comes, as what a program prints does. It comes
// in pieces that may end partway through a line, so the start of a line waits for the rest
// of it. A carriage return ends a line too, as a progress bar goes back to the start of its
// line with one to draw itself again.
export class TextLines {
  // What came after the last line's end: the start of a line still to come.
  private partial = '';

  // The lines that text, what came next, ends, in order.
  read(text: string): string[] {
    const lines = (this.partial + text).split(/\r?\n|\r/);
    this.partial = lines.pop() ?? '';
    return lines;
  }

  // The last line, which ended without a line break, if there is one, for once nothing more
  // will come.
  end(): string[] {
    const last = this.partial;
    this.partial = '';
    return last ? [last] : [];
  }
}
