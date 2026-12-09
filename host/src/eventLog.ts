// A process's events (see ProcessEvent in protocol.ts), kept in a file of its own, one
// line each: the event's message as it was sent, so the server can send it again as it
// is. An event's number is that of its line, from 1, so nothing else needs keeping, and
// the server keeps no events in memory, only where each line ends, which is how it reads
// just the events a connection missed (see after).
import fs from 'node:fs';

export interface EventLog {
  // How many events the file holds.
  count(): number;
  // Adds an event's message (line, without a line break) to the end of the file.
  append(line: string): void;
  // The events after the one numbered after, as their lines, each with its line break.
  after(after: number): string;
  // The last event's line, without its line break, or undefined when there's none.
  last(): string | undefined;
  // Done with appending, as the process has ended: from then on the file is only read.
  close(): void;
}

// How much of the file is read at a time when opening it.
const CHUNK = 1024 * 1024;

// Where each line of file ends, in bytes, after its line break: the first's first.
function lineEnds(file: string) {
  const ends: number[] = [];
  const buffer = Buffer.alloc(CHUNK);
  const fd = fs.openSync(file, 'r');
  try {
    for (let done = 0; ; ) {
      const read = fs.readSync(fd, buffer, 0, CHUNK, done);
      if (read === 0) break;
      for (let at = buffer.indexOf(10); at !== -1 && at < read; at = buffer.indexOf(10, at + 1)) ends.push(done + at + 1);
      done += read;
    }
  } finally {
    fs.closeSync(fd);
  }
  return ends;
}

// Opens the events in file, which is made if it isn't there. A line the server was
// writing when it stopped, which has no line break yet, is cut off, as its event was
// never sent, and the next is numbered in its place. It's cut off through the file's
// path, before the file is opened for appending, as Windows, where the tests run too,
// doesn't let a file opened for appending be cut.
export function openLog(file: string): EventLog {
  fs.closeSync(fs.openSync(file, 'a'));
  const ends = lineEnds(file);
  let size = ends.at(-1) ?? 0;
  if (fs.statSync(file).size > size) fs.truncateSync(file, size);
  let fd: number | undefined = fs.openSync(file, 'a');

  // The bytes from start to end, as text, read through a descriptor of their own, as the
  // one for appending is closed once the process has ended.
  function read(start: number, end: number) {
    if (end <= start) return '';
    const bytes = Buffer.alloc(end - start);
    const reader = fs.openSync(file, 'r');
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

  return {
    count: () => ends.length,
    append(line) {
      if (fd === undefined) throw new Error(`The events in ${file} are closed.`);
      const bytes = Buffer.from(`${line}\n`);
      fs.writeSync(fd, bytes);
      size += bytes.length;
      ends.push(size);
    },
    after(after) {
      if (after >= ends.length) return '';
      return read(after > 0 ? ends[after - 1] : 0, size);
    },
    last() {
      if (ends.length === 0) return undefined;
      return read(ends.length > 1 ? ends[ends.length - 2] : 0, size - 1);
    },
    close() {
      if (fd === undefined) return;
      fs.closeSync(fd);
      fd = undefined;
    },
  };
}
