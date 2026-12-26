// The lines of text that come in on a stream, put together from the chunks they come in, which
// start and end anywhere: the app's requests on a connection, a line each (see Connection), and
// the messages claude prints, a line each too (see SessionStatePublisher). The line still coming
// is kept in pieces until its line break comes, so a long one, such as a message with images,
// isn't copied again with each chunk, and it keeps how long that line is so far, so the server
// can reject a request that's too long before all of it has come.
export class IncomingLines {
  // The line still coming, in pieces, and how long it is so far, in characters.
  private pieces: string[] = [];
  private length = 0;

  // Adds chunk, and gives the lines it ends, without their line breaks: the first with
  // what came of it before. What comes after its last line break is kept, as the start of
  // the next line.
  add(chunk: string) {
    const lines = chunk.split('\n');
    const rest = lines.pop() ?? '';
    if (lines.length > 0) {
      lines[0] = [...this.pieces, lines[0]].join('');
      this.drop();
    }
    if (rest) {
      this.pieces.push(rest);
      this.length += rest.length;
    }
    return lines;
  }

  // Whether the line still coming is longer than most characters already.
  isLongerThan(most: number) {
    return this.length > most;
  }

  // Lets go of the line still coming, as when the connection is closing.
  drop() {
    this.pieces = [];
    this.length = 0;
  }
}
