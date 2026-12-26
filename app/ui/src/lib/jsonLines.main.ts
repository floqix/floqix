// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: text of one JSON value to a line, read as it comes, as claude prints its
// messages (stream-json) and as the app writes its own to claude. The text comes in pieces
// that may end partway through a line, so the start of a line waits for the rest of it.
// Line is what each line holds, as whoever writes them says.
export class JsonLines<Line> {
  // What came after the last line break: the start of a line still to come, in the pieces
  // it came in, as putting them together with each piece would read a long line, such as
  // one with a page of many MB, over and over.
  private partial: string[] = [];

  // The values on the lines that text, what came next, ends, in order, leaving out any
  // line that isn't JSON. What comes after its last line break waits for the rest of its
  // line.
  read(text: string): Line[] {
    const lines = text.split('\n');
    const rest = lines.pop() ?? '';
    if (lines.length > 0) {
      lines[0] = this.partial.join('') + lines[0];
      this.partial = [];
    }
    if (rest) this.partial.push(rest);
    return lines.flatMap((line) => JsonLines.parse<Line>(line));
  }

  // The value on the last line, which ended without a line break, if it's JSON, for once
  // nothing more will come.
  end(): Line[] {
    const last = this.partial.join('');
    this.partial = [];
    return JsonLines.parse<Line>(last);
  }

  // The value on line, or none when it isn't JSON.
  private static parse<Line>(line: string): Line[] {
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  }
}
