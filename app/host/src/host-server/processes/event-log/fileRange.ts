// The bytes of a file from one place in it to another, for the event log to read the lines
// of the events it's asked for: it reads them through the file's descriptor, as text, as
// far as the file goes. A read can give fewer bytes than it was asked for, so it reads on
// until it has them all, or the file has ended. It keeps how many it has read, so what asks
// for the text needn't.
import fs from 'node:fs';

export class FileRange {
  private readonly fd: number;
  private readonly start: number;
  private readonly bytes: Buffer;
  // How many of the bytes it has read, and whether the file ended before the rest.
  private got = 0;
  private ended = false;

  // The bytes from start to end, which isn't before start, of the file open at fd.
  constructor(fd: number, start: number, end: number) {
    this.fd = fd;
    this.start = start;
    this.bytes = Buffer.alloc(end - start);
  }

  // The bytes, as text, once it has read them.
  text() {
    while (this.hasMore()) this.readMore();
    return this.bytes.toString('utf8', 0, this.got);
  }

  // Whether some of the bytes are still to be read, from a file that hasn't ended.
  private hasMore() {
    return !this.ended && this.got < this.bytes.length;
  }

  // Reads as many of the bytes still to be read as the file gives at once.
  private readMore() {
    const got = fs.readSync(this.fd, this.bytes, this.got, this.bytes.length - this.got, this.start + this.got);
    if (got === 0) this.ended = true;
    this.got += got;
  }
}
