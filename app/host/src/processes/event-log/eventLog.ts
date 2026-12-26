// A process's events (see ProcessEvent in protocol.ts), kept in a file of its own, one
// line each: the event's message as it was sent, so the server can send it again as it
// is. An event's sequence number is the number of its line, from 1, so nothing else needs
// keeping, and the server keeps no events in memory, only where each line ends, which is
// how it reads just the events a connection missed (see after).
import fs from 'node:fs';
import { FileRange } from './fileRange.ts';
import { LineReader } from './lineReader.ts';

export class EventLog {
  private readonly file: string;
  private readonly ends: number[];
  private size: number;
  private fd: number | undefined;

  // Opens the events in file, which is made if it isn't there. The file is truncated
  // before an incomplete line, one the server was writing when it stopped, which has no
  // line break yet, as its event was never sent, and the next event gets its sequence
  // number. It's truncated through its path, before it's opened for appending, as
  // Windows, where the tests run too, doesn't let a file opened for appending be
  // truncated.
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

  // The events after the one whose sequence number is after, as their lines, each with
  // its line break.
  after(after: number) {
    if (after >= this.ends.length) return '';
    return this.read(this.endOf(after), this.size);
  }

  // The last event's line, without its line break, or undefined when there's none.
  last() {
    if (this.ends.length === 0) return undefined;
    return this.read(this.endOf(this.ends.length - 1), this.size - 1);
  }

  // Where the event whose sequence number is seq ends in the file, after its line break,
  // which is where the next one starts: 0 for seq 0, before the first.
  private endOf(seq: number) {
    return seq > 0 ? this.ends[seq - 1] : 0;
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
    const fd = fs.openSync(file, 'r');
    try {
      const lines = new LineReader(fd);
      while (lines.hasNextLine()) ends.push(lines.nextLineEnd());
    } finally {
      fs.closeSync(fd);
    }
    return ends;
  }

  // The bytes from start to end, as text, read through a descriptor of their own, as the
  // one for appending is closed once the process has ended.
  private read(start: number, end: number) {
    if (end <= start) return '';
    const reader = fs.openSync(this.file, 'r');
    try {
      return new FileRange(reader, start, end).text();
    } finally {
      fs.closeSync(reader);
    }
  }
}
