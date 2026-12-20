import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { EventLog } from './eventLog.ts';

function tempFile() {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'host-server-log-'));
  return path.join(folder, 'events.jsonl');
}

test('numbers events by their line, and gives those after a number', () => {
  const log = new EventLog(tempFile());
  assert.equal(log.count(), 0);
  assert.equal(log.after(0), '');
  assert.equal(log.last(), undefined);
  log.append('{"n":1}');
  log.append('{"n":2,"text":"é ✓"}');
  log.append('{"n":3}');
  assert.equal(log.count(), 3);
  assert.equal(log.after(0), '{"n":1}\n{"n":2,"text":"é ✓"}\n{"n":3}\n');
  assert.equal(log.after(1), '{"n":2,"text":"é ✓"}\n{"n":3}\n');
  assert.equal(log.after(3), '');
  assert.equal(log.last(), '{"n":3}');
  log.close();
});

test('reads what it holds after it is closed and opened again', () => {
  const file = tempFile();
  const first = new EventLog(file);
  first.append('{"n":1}');
  first.append('{"n":2}');
  first.close();
  assert.equal(first.after(1), '{"n":2}\n');
  assert.throws(() => first.append('{"n":3}'));
  const again = new EventLog(file);
  assert.equal(again.count(), 2);
  assert.equal(again.last(), '{"n":2}');
  again.append('{"n":3}');
  assert.equal(again.after(1), '{"n":2}\n{"n":3}\n');
  again.close();
});

test('cuts off a line that was being written when the server stopped', () => {
  const file = tempFile();
  fs.writeFileSync(file, '{"n":1}\n{"n":2}\n{"n":3,"te');
  const log = new EventLog(file);
  assert.equal(log.count(), 2);
  assert.equal(log.last(), '{"n":2}');
  log.append('{"n":3}');
  log.close();
  assert.equal(fs.readFileSync(file, 'utf8'), '{"n":1}\n{"n":2}\n{"n":3}\n');
});

test('counts the lines of a file bigger than it reads at a time', () => {
  const file = tempFile();
  const line = `{"data":"${'x'.repeat(1000)}"}`;
  fs.writeFileSync(file, `${line}\n`.repeat(3000));
  const log = new EventLog(file);
  assert.equal(log.count(), 3000);
  assert.equal(log.after(2998), `${line}\n${line}\n`);
  log.close();
});
