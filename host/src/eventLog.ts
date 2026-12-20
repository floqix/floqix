// A process's events (see ProcessEvent in protocol.ts), kept in a file of its own, one
// line each: the event's message as it was sent, so the server can send it again as it
// is. An event's number is that of its line, from 1, so nothing else needs keeping, and
// the server keeps no events in memory, only where each line ends, which is how it reads
// just the events a connection missed (see after).
import fs from 'node:fs';

export class EventLog {
  // How much of the file is read at a time when opening it.
  private static readonly CHUNK = 1024 * 1024;

  private readonly file: string;
  private readonly ends: number[];
  private size: number;
  private fd: number | undefined;

  // Opens the events in file, which is made if it isn't there. A line the server was
  // writing when it stopped, which has no line break yet, is cut off, as its event was
  // never sent, and the next is numbered in its place. It's cut off through the file's
  // path, before the file is opened for appending, as Windows, where the tests run too,
  // doesn't let a file opened for appending be cut.
  constructor(file: string) {
    this.file = file;
    fs.closeSync(fs.openSync(file, 'a'));
    this.ends = EventLog.lineEnds(file);
    this.size = this.ends.at(-1) ?? 0;
    if (fs.statSync(file).size > this.size) fs.truncateSync(file, this.size);
    this.fd = fs.openSync(file, 'a');
  }

  // How many events the file holds.
  count() {
    return this.ends.length;
  }

  // Adds an event's message (line, without a line break) to the end of the file.
  append(line: string) {
    if (this.fd === undefined) throw new Error(`The events in ${this.file} are closed.`);
    const bytes = Buffer.from(`${line}\n`);
    fs.writeSync(this.fd, bytes);
    this.size += bytes.length;
    this.ends.push(this.size);
  }

  // The events after the one numbered after, as their lines, each with its line break.
  after(after: number) {
    if (after >= this.ends.length) return '';
    return this.read(after > 0 ? this.ends[after - 1] : 0, this.size);
  }

  // The last event's line, without its line break, or undefined when there's none.
  last() {
    if (this.ends.length === 0) return undefined;
    return this.read(this.ends.length > 1 ? this.ends[this.ends.length - 2] : 0, this.size - 1);
  }

  // Done with appending, as the process has ended: from then on the file is only read.
  close() {
    if (this.fd === undefined) return;
    fs.closeSync(this.fd);
    this.fd = undefined;
  }

  // Where each line of file ends, in bytes, after its line break: the first's first.
  private static lineEnds(file: string) {
    const ends: number[] = [];
    const buffer = Buffer.alloc(EventLog.CHUNK);
    const fd = fs.openSync(file, 'r');
    try {
      for (let done = 0; ; ) {
        const read = fs.readSync(fd, buffer, 0, EventLog.CHUNK, done);
        if (read === 0) break;
        for (let at = buffer.indexOf(10); at !== -1 && at < read; at = buffer.indexOf(10, at + 1)) ends.push(done + at + 1);
        done += read;
      }
    } finally {
      fs.closeSync(fd);
    }
    return ends;
  }

  // The bytes from start to end, as text, read through a descriptor of their own, as the
  // one for appending is closed once the process has ended.
  private read(start: number, end: number) {
    if (end <= start) return '';
    const bytes = Buffer.alloc(end - start);
    const reader = fs.openSync(this.file, 'r');
    try {
      let done = 0;
      while (done < bytes.length) {
        const got = fs.readSync(reader, bytes, done, bytes.length - done, start + done);
        if (got === 0) break;
        done += got;
      }
      return bytes.toString('utf8', 0, done);
    } finally {
      fs.closeSync(reader);
    }
  }
}
