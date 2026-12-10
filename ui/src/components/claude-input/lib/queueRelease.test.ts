// Tests for what a chat's queue sends next, one message at a time or, once stopping
// Claude has released them, together (queueRelease.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PermissionMode, SentFile } from '../../../lib/bridge.ts';
import type { QueuedMessage } from '../../../lib/interfaces/QueuedMessage.ts';
import { QueueRelease } from './queueRelease.ts';

// A queued message with the ID id, saying text, released by a stop unless held says it
// was queued after one, in the permission mode mode, with the files files.
function queued(id: string, text: string, { held = false, mode = 'auto', files = [] }: { held?: boolean; mode?: PermissionMode; files?: SentFile[] } = {}) {
  const message: QueuedMessage = { id, text, files, permissionMode: mode };
  return held ? message : { ...message, released: true };
}

function file(name: string): SentFile {
  return { name, size: 1, path: `C:\\files\\${name}` };
}

// The IDs of the messages that go next.
function next(queue: QueuedMessage[], editingId: string | null = null) {
  return QueueRelease.next(queue, editingId).map((message) => message.id);
}

test('without a stop, the queue goes one message at a time', () => {
  assert.deepEqual(next([queued('a', 'First', { held: true }), queued('b', 'Second', { held: true })]), ['a']);
});

test('the messages a stop released go together, as one message with all their files', () => {
  const queue = [queued('a', 'Fix the test', { files: [file('error.png')] }), queued('b', 'Then the build'), queued('c', 'And the notes', { files: [file('notes.txt')] })];
  assert.deepEqual(next(queue), ['a', 'b', 'c']);
  assert.deepEqual(QueueRelease.joined(QueueRelease.next(queue, null)), {
    text: 'Fix the test\n\nThen the build\n\nAnd the notes',
    files: [file('error.png'), file('notes.txt')],
    permissionMode: 'auto',
  });
});

test('a message with files and no text adds its files and no empty lines', () => {
  const going = [queued('a', 'Look at these'), queued('b', '', { files: [file('one.png')] }), queued('c', 'Thanks')];
  assert.deepEqual(QueueRelease.joined(going).text, 'Look at these\n\nThanks');
  assert.deepEqual(QueueRelease.joined(going).files, [file('one.png')]);
});

test('a message queued after the stop goes on its own, after the released ones', () => {
  const queue = [queued('a', 'First'), queued('b', 'Second'), queued('c', 'Later', { held: true }), queued('d', 'Later still', { held: true })];
  assert.deepEqual(next(queue), ['a', 'b']);
  assert.deepEqual(next(queue.slice(2)), ['c']);
});

test('a slash command goes on its own, and the released messages after it go together', () => {
  const queue = [queued('a', 'Sum up the notes'), queued('b', '/compact'), queued('c', 'Go on'), queued('d', 'Then stop')];
  assert.deepEqual(next(queue), ['a']);
  assert.deepEqual(next(queue.slice(1)), ['b']);
  assert.deepEqual(next(queue.slice(2)), ['c', 'd']);
});

test('a message queued in another permission mode goes together with those after it in that mode', () => {
  const queue = [queued('a', 'Plan it', { mode: 'manual' }), queued('b', 'Build it'), queued('c', 'Test it')];
  assert.deepEqual(next(queue), ['a']);
  assert.deepEqual(next(queue.slice(1)), ['b', 'c']);
});

test('the message you are editing holds the queue, and goes with the rest once the edit is done', () => {
  const queue = [queued('a', 'First'), queued('b', 'Second'), queued('c', 'Third')];
  assert.deepEqual(next(queue, 'b'), ['a']);
  assert.deepEqual(next(queue.slice(1), 'b'), []);
  assert.deepEqual(next(queue.slice(1)), ['b', 'c']);
});

test('a stop releases every message waiting, and leaves a queue it has released already as it is', () => {
  const queue = [queued('a', 'First', { held: true }), queued('b', 'Second')];
  const released = QueueRelease.released(queue);
  assert.deepEqual(
    released.map((message) => message.released),
    [true, true],
  );
  assert.equal(QueueRelease.released(released), released);
  const empty: QueuedMessage[] = [];
  assert.equal(QueueRelease.released(empty), empty);
});
