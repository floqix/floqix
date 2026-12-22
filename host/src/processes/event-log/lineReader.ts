// A reader of a file's lines, for the event log to find where each of its events ends: it
// reads the file through its descriptor a chunk at a time, and says where each line ends,
// in bytes from the file's start, after its line break. It keeps how far it has read and
// where it found the last line break, so what reads the lines needn't. A last line without
// a line break isn't one yet, as nothing says where it ends.
import fs from 'node:fs';

export class LineReader {
  // How much of the file is read at a time.
  private static readonly CHUNK = 1024 * 1024;

  private readonly fd: number;
  private readonly buffer = Buffer.alloc(LineReader.CHUNK);
  // Where in the file the chunk in buffer starts, and how many of its bytes were read.
  private chunkStart = 0;
  private chunkLength = 0;
  // Where in buffer the next line starts, after the last line break found, and the line
  // break (10) that ends it, once found, or -1 until then.
  private lineStart = 0;
  private lineBreak = -1;

  // The lines of the file open at fd, from its start.
  constructor(fd: number) {
    this.fd = fd;
  }

  // Whether the file has another line, with its line break, reading on to find it.
  hasNextLine() {
    while (this.lineBreak === -1) {
      const at = this.buffer.indexOf(10, this.lineStart);
      if (at !== -1 && at < this.chunkLength) this.lineBreak = at;
      else if (!this.readChunk()) return false;
    }
    return true;
  }

  // Where the next line ends, after its line break.
  nextLineEnd() {
    if (!this.hasNextLine()) throw new Error('The file has no more lines.');
    const end = this.chunkStart + this.lineBreak + 1;
    this.lineStart = this.lineBreak + 1;
    this.lineBreak = -1;
    return end;
  }

  // Reads the chunk after the one in buffer into it, and says whether there was one.
  private readChunk() {
    this.chunkStart += this.chunkLength;
    this.chunkLength = fs.readSync(this.fd, this.buffer, 0, LineReader.CHUNK, this.chunkStart);
    this.lineStart = 0;
    return this.chunkLength > 0;
  }
}
