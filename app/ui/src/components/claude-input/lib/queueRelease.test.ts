// Tests for what a chat's queue sends next, one message at a time or, once stopping
// Claude has released them, together, and how it waits for the session's turn to run
// (queueRelease.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ModelPick, PermissionMode, SentFile } from '../../../lib/bridge.ts';
import type { QueuedMessage } from '../../../lib/interfaces/QueuedMessage.ts';
import { QueueRelease } from './queueRelease.ts';

// A queued message with the ID id, saying text, released by a stop unless held says it
// was queued after one, in the permission mode mode, with the files files, and with the
// model and effort level pick, when it has one.
function queued(
  id: string,
  text: string,
  { held = false, mode = 'auto', files = [], pick }: { held?: boolean; mode?: PermissionMode; files?: SentFile[]; pick?: ModelPick } = {},
) {
  const message: QueuedMessage = { id, text, files, permissionMode: mode, ...(pick ? { pick } : {}) };
  return held ? message : { ...message, released: true };
}

function file(name: string): SentFile {
  return { name, size: 1, path: `C:\\files\\${name}` };
}

// The IDs of the messages that go next.
function next(queue: QueuedMessage[], editingId: string | null = null) {
  return QueueRelease.next(queue, editingId).map((message) => message.id);
}

// Three messages a stop released, the first and last with a file each.
function releasedQueue() {
  return [queued('a', 'Fix the test', { files: [file('error.png')] }), queued('b', 'Then the build'), queued('c', 'And the notes', { files: [file('notes.txt')] })];
}

// Two messages waiting, the first queued after a stop.
function waiting() {
  return [queued('a', 'First', { held: true }), queued('b', 'Second')];
}

test('without a stop, the queue goes one message at a time', () => {
  // Given
  const queue = [queued('a', 'First', { held: true }), queued('b', 'Second', { held: true })];

  // When
  const going = next(queue);

  // Then
  assert.deepEqual(going, ['a']);
});

test('the messages a stop released go together', () => {
  // Given
  const queue = releasedQueue();

  // When
  const going = next(queue);

  // Then
  assert.deepEqual(going, ['a', 'b', 'c']);
});

test('the messages a stop released go as one message with all their files', () => {
  // Given
  const queue = releasedQueue();

  // When
  const message = QueueRelease.joined(QueueRelease.next(queue, null));

  // Then
  const expected = {
    text: 'Fix the test\n\nThen the build\n\nAnd the notes',
    files: [file('error.png'), file('notes.txt')],
    permissionMode: 'auto',
    pick: { model: null, effort: null },
  };
  assert.deepEqual(message, expected);
});

test('a message with files and no text adds its files and no empty lines', () => {
  // Given
  const going = [queued('a', 'Look at these'), queued('b', '', { files: [file('one.png')] }), queued('c', 'Thanks')];

  // When
  const message = QueueRelease.joined(going);

  // Then
  const expected = { text: 'Look at these\n\nThanks', files: [file('one.png')], permissionMode: 'auto', pick: { model: null, effort: null } };
  assert.deepEqual(message, expected);
});

test('a message queued after the stop goes on its own, after the released ones', () => {
  // Given
  const queue = [queued('a', 'First'), queued('b', 'Second'), queued('c', 'Later', { held: true }), queued('d', 'Later still', { held: true })];

  // When
  // What goes first, and what goes once those have gone.
  const turns = [next(queue), next(queue.slice(2))];

  // Then
  assert.deepEqual(turns, [['a', 'b'], ['c']]);
});

test('a slash command goes on its own, and the released messages after it go together', () => {
  // Given
  const queue = [queued('a', 'Sum up the notes'), queued('b', '/compact'), queued('c', 'Go on'), queued('d', 'Then stop')];

  // When
  // What goes first, and then each time what went before has gone.
  const turns = [next(queue), next(queue.slice(1)), next(queue.slice(2))];

  // Then
  assert.deepEqual(turns, [['a'], ['b'], ['c', 'd']]);
});

test('a message queued in another permission mode goes together with those after it in that mode', () => {
  // Given
  const queue = [queued('a', 'Plan it', { mode: 'manual' }), queued('b', 'Build it'), queued('c', 'Test it')];

  // When
  // What goes first, and what goes once that has gone.
  const turns = [next(queue), next(queue.slice(1))];

  // Then
  assert.deepEqual(turns, [['a'], ['b', 'c']]);
});

test('a message queued with another model picked goes together with those after it with that model', () => {
  // Given
  const sonnet = { model: 'sonnet', effort: 'high' };
  const queue = [queued('a', 'Plan it', { pick: { model: 'opus', effort: 'high' } }), queued('b', 'Build it', { pick: sonnet }), queued('c', 'Test it', { pick: sonnet })];

  // When
  // What goes first, and what goes once that has gone.
  const turns = [next(queue), next(queue.slice(1))];

  // Then
  assert.deepEqual(turns, [['a'], ['b', 'c']]);
});

test('messages going together go with the model and effort level they were queued with', () => {
  // Given
  const pick = { model: 'sonnet', effort: 'low' };
  const queue = [queued('a', 'Fix the test', { pick }), queued('b', 'Then the build', { pick })];

  // When
  const { pick: joined } = QueueRelease.joined(QueueRelease.next(queue, null));

  // Then
  assert.deepEqual(joined, pick);
});

test('a message queued before a model could be picked goes with neither picked', () => {
  // Given
  const queue = [queued('a', 'Fix the test')];

  // When
  const { pick } = QueueRelease.joined(QueueRelease.next(queue, null));

  // Then
  assert.deepEqual(pick, { model: null, effort: null });
});

test('the message you are editing holds the queue, and goes with the rest once the edit is done', () => {
  // Given
  const queue = [queued('a', 'First'), queued('b', 'Second'), queued('c', 'Third')];

  // When
  // What goes while b is being edited, what goes once a has gone, and what goes once the
  // edit is done.
  const turns = [next(queue, 'b'), next(queue.slice(1), 'b'), next(queue.slice(1))];

  // Then
  assert.deepEqual(turns, [['a'], [], ['b', 'c']]);
});

test("what goes next waits for the session's turn to run as the one message it goes as, before the rest", () => {
  // Given
  const later = queued('d', 'Later', { held: true });
  const queue = [...releasedQueue(), later];

  // When
  const inLine = QueueRelease.inLine(queue, QueueRelease.next(queue, null), 5_000);

  // Then
  const first = {
    id: 'a',
    text: 'Fix the test\n\nThen the build\n\nAnd the notes',
    files: [file('error.png'), file('notes.txt')],
    permissionMode: 'auto',
    pick: { model: null, effort: null },
    sentAt: 5_000,
  };
  assert.deepEqual(inLine, [first, later]);
});

test("a message that waits for the session's turn already goes on waiting as it is", () => {
  // Given
  const queue: QueuedMessage[] = [{ ...queued('a', 'First', { held: true }), sentAt: 5_000 }, queued('b', 'Second')];

  // When
  const again = QueueRelease.inLine(queue, QueueRelease.next(queue, null), 9_000);

  // Then
  assert.equal(again, queue);
});

test("messages released with one that waits for the session's turn wait as one with it, from when it was sent", () => {
  // Given
  const queue: QueuedMessage[] = [{ ...queued('a', 'First'), sentAt: 5_000 }, queued('b', 'Second')];

  // When
  const inLine = QueueRelease.inLine(queue, QueueRelease.next(queue, null), 9_000);

  // Then
  assert.deepEqual(inLine, [{ id: 'a', text: 'First\n\nSecond', files: [], permissionMode: 'auto', pick: { model: null, effort: null }, sentAt: 5_000 }]);
});

test("a message that waits for the session's turn goes on its own, even before released ones", () => {
  // Given
  const queue: QueuedMessage[] = [{ ...queued('a', 'First', { held: true }), sentAt: 5_000 }, queued('b', 'Second'), queued('c', 'Third')];

  // When
  const going = next(queue);

  // Then
  assert.deepEqual(going, ['a']);
});

test('taking the queue back gives every message in it as one, with all their files', () => {
  // Given
  const queue = [queued('a', 'Fix the test', { files: [file('error.png')] }), queued('b', '/compact'), queued('c', 'Go on', { mode: 'manual', files: [file('notes.txt')] })];

  // When
  const takenBack = QueueRelease.takenBack(queue);

  // Then
  assert.deepEqual(takenBack, { text: 'Fix the test\n\n/compact\n\nGo on', files: [file('error.png'), file('notes.txt')] });
});

test('a stop releases every message waiting', () => {
  // Given
  const queue = waiting();

  // When
  const released = QueueRelease.released(queue);

  // Then
  assert.deepEqual(
    released.map((message) => message.released),
    [true, true],
  );
});

test('a stop leaves a queue it has released already as it is', () => {
  // Given
  const released = QueueRelease.released(waiting());

  // When
  const again = QueueRelease.released(released);

  // Then
  assert.equal(again, released);
});

test('a stop with no message waiting leaves the queue as it is', () => {
  // Given
  const empty: QueuedMessage[] = [];

  // When
  const released = QueueRelease.released(empty);

  // Then
  assert.equal(released, empty);
});
