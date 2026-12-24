import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { EventLog } from './eventLog.ts';

function tempFile() {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'host-server-log-'));
  return path.join(folder, 'events.jsonl');
}

// A log in a new file, which is closed when the test t ends.
function newLog(t: TestContext) {
  const log = new EventLog(tempFile());
  t.after(() => log.close());
  return log;
}

// A log that has had two events and is closed, as a process's is once it has ended
// (first), and the file it keeps them in.
function closedLog() {
  const file = tempFile();
  const first = new EventLog(file);
  first.append('{"n":1}');
  first.append('{"n":2}');
  first.close();
  return { file, first };
}

// The file of closedLog opened again, once the log before has rejected a third event,
// as it takes none once closed. It's closed when the test t ends.
function openedAgain(t: TestContext) {
  const { file, first } = closedLog();
  try {
    first.append('{"n":3}');
  } catch {
    // Rejected (see "takes no more events once it is closed"), which is to leave the
    // file as it was.
  }
  const again = new EventLog(file);
  t.after(() => again.close());
  return again;
}

// A log opened on a file whose last line is incomplete, without its line break, as the
// server leaves the line it was writing when it stopped, and that file. The log is closed
// when the test t ends.
function withIncompleteLine(t: TestContext) {
  const file = tempFile();
  fs.writeFileSync(file, '{"n":1}\n{"n":2}\n{"n":3,"te');
  const log = new EventLog(file);
  t.after(() => log.close());
  return { file, log };
}

test('holds no events in a new file', (t) => {
  // Given
  const log = newLog(t);

  // When
  const held = { count: log.count(), after: log.after(0), last: log.last() };

  // Then
  const expected = { count: 0, after: '', last: undefined };
  assert.deepEqual(held, expected);
});

test('numbers events by their line, and gives those after a number', (t) => {
  // Given
  const log = newLog(t);

  // When
  log.append('{"n":1}');
  log.append('{"n":2,"text":"é ✓"}');
  log.append('{"n":3}');
  const held = { count: log.count(), after: { 0: log.after(0), 1: log.after(1), 3: log.after(3) }, last: log.last() };

  // Then
  const expected = {
    count: 3,
    after: { 0: '{"n":1}\n{"n":2,"text":"é ✓"}\n{"n":3}\n', 1: '{"n":2,"text":"é ✓"}\n{"n":3}\n', 3: '' },
    last: '{"n":3}',
  };
  assert.deepEqual(held, expected);
});

test('reads its events once it is closed', () => {
  // Given
  const { first } = closedLog();

  // When
  const after = first.after(1);

  // Then
  assert.equal(after, '{"n":2}\n');
});

test('takes no more events once it is closed', () => {
  // Given
  const { first } = closedLog();

  // When
  const append = () => first.append('{"n":3}');

  // Then
  assert.throws(append);
});

test('holds what it held when it is opened again', (t) => {
  // Given
  const again = openedAgain(t);

  // When
  const held = { count: again.count(), last: again.last() };

  // Then
  const expected = { count: 2, last: '{"n":2}' };
  assert.deepEqual(held, expected);
});

test('numbers a new event after those it held when it is opened again', (t) => {
  // Given
  const again = openedAgain(t);

  // When
  again.append('{"n":3}');
  const after = again.after(1);

  // Then
  assert.equal(after, '{"n":2}\n{"n":3}\n');
});

test('leaves out a line that was being written when the server stopped', (t) => {
  // Given
  const { log } = withIncompleteLine(t);

  // When
  const held = { count: log.count(), last: log.last() };

  // Then
  const expected = { count: 2, last: '{"n":2}' };
  assert.deepEqual(held, expected);
});

test('writes the next event in place of the incomplete line', (t) => {
  // Given
  const { file, log } = withIncompleteLine(t);

  // When
  log.append('{"n":3}');
  log.close();
  const written = fs.readFileSync(file, 'utf8');

  // Then
  assert.equal(written, '{"n":1}\n{"n":2}\n{"n":3}\n');
});

test('counts the lines of a file bigger than it reads at a time', (t) => {
  // Given
  const file = tempFile();
  const line = `{"data":"${'x'.repeat(1000)}"}`;
  fs.writeFileSync(file, `${line}\n`.repeat(3000));
  const log = new EventLog(file);
  t.after(() => log.close());

  // When
  const held = { count: log.count(), after: { 2998: log.after(2998) } };

  // Then
  const expected = { count: 3000, after: { 2998: `${line}\n${line}\n` } };
  assert.deepEqual(held, expected);
});
