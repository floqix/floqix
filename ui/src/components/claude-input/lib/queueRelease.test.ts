// Tests for what a chat's queue sends next, one message at a time or, once stopping
// Claude has released them, together (queueRelease.ts). npm test runs them.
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

test('messages that waited go back in the text box as one, with all their files, in the first one’s mode and pick', () => {
  // Given
  const pick: ModelPick = { model: 'sonnet', effort: 'high' };
  const queue = [queued('a', 'Fix the test', { held: true, mode: 'acceptEdits', files: [file('log.txt')], pick }), queued('b', 'Then commit', { held: true })];

  // When
  const draft = QueueRelease.draftOf(queue);

  // Then
  const expected = {
    text: 'Fix the test\n\nThen commit',
    files: [{ ...file('log.txt'), id: draft?.files[0]?.id }],
    permissionMode: 'acceptEdits',
    pick,
  };
  assert.deepEqual(draft, expected);
});

test("each file that goes back in the text box has an ID of the box's own", () => {
  // Given
  const queue = [queued('a', 'Compare these', { files: [file('one.txt'), file('two.txt')] })];

  // When
  const ids = QueueRelease.draftOf(queue)?.files.map((each) => each.id) ?? [];

  // Then
  assert.equal(new Set(ids.filter((id) => typeof id === 'string' && id.length > 0)).size, 2);
});

test('no message waiting puts nothing back in the text box', () => {
  // When
  const drafts = [QueueRelease.draftOf([]), QueueRelease.draftOf(undefined)];

  // Then
  assert.deepEqual(drafts, [undefined, undefined]);
});
