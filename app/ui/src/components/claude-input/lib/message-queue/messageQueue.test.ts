// Tests for the messages that wait their turn in a chat (messageQueue.ts): what goes next, one
// message at a time or, once stopping Claude has released them, together, how it waits for the
// session's turn to run, and how you change the queue. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ModelPick, SentFile } from '../../../../lib/bridge.ts';
import type { QueuedMessage } from '../../../../lib/interfaces/QueuedMessage.ts';
import { MessageQueue } from './messageQueue.ts';

// A queued message with the ID id, saying text, released by a stop unless held says it
// was queued after one, in the permission mode mode, with the files files, with the model
// and effort level pick, when it has one, and waiting for the session's turn to run since
// sentAt, when it does.
function queued(
  id: string,
  text: string,
  { held = false, mode = 'auto', files = [], pick, sentAt }: { held?: boolean; mode?: string; files?: SentFile[]; pick?: ModelPick; sentAt?: number } = {},
) {
  const message: QueuedMessage = { id, text, files, permissionMode: mode, ...(pick ? { pick } : {}), ...(sentAt === undefined ? {} : { sentAt }) };
  return held ? message : { ...message, released: true };
}

function file(name: string): SentFile {
  return { name, size: 1, path: `C:\\files\\${name}` };
}

// The texts of what goes from queue, in turn, each once what goes before it has gone, until
// nothing more does.
function turns(queue: MessageQueue): string[] {
  const texts = [];
  for (let left = queue, next = left.next(); next; left = left.withoutNext(), next = left.next()) texts.push(next.text);
  return texts;
}

// The IDs of the messages in queue, the next first.
function ids(queue: MessageQueue) {
  return queue.messages().map((message) => message.id);
}

// Three messages a stop released, the first and last with a file each.
function released() {
  return [queued('a', 'Fix the test', { files: [file('error.png')] }), queued('b', 'Then the build'), queued('c', 'And the notes', { files: [file('notes.txt')] })];
}

// Two messages waiting, the first queued after a stop.
function waiting() {
  return new MessageQueue([queued('a', 'First', { held: true }), queued('b', 'Second')]);
}

test('without a stop, the queue goes one message at a time', () => {
  // Given
  const queue = new MessageQueue([queued('a', 'First', { held: true }), queued('b', 'Second', { held: true })]);

  // When
  const texts = turns(queue);

  // Then
  assert.deepEqual(texts, ['First', 'Second']);
});

test('the messages a stop released go as one message with all their files', () => {
  // Given
  const queue = new MessageQueue(released());

  // When
  const next = queue.next();

  // Then
  const expected = {
    id: 'a',
    text: 'Fix the test\n\nThen the build\n\nAnd the notes',
    files: [file('error.png'), file('notes.txt')],
    permissionMode: 'auto',
    pick: {},
    sentAt: undefined,
  };
  assert.deepEqual(next, expected);
});

test('a message queued after the stop goes on its own, after the released ones', () => {
  // Given
  const queue = new MessageQueue([queued('a', 'First'), queued('b', 'Second'), queued('c', 'Later', { held: true }), queued('d', 'Later still', { held: true })]);

  // When
  const texts = turns(queue);

  // Then
  assert.deepEqual(texts, ['First\n\nSecond', 'Later', 'Later still']);
});

test('a slash command goes on its own, and the released messages after it go together', () => {
  // Given
  const queue = new MessageQueue([queued('a', 'Sum up the notes'), queued('b', '/compact'), queued('c', 'Go on'), queued('d', 'Then stop')]);

  // When
  const texts = turns(queue);

  // Then
  assert.deepEqual(texts, ['Sum up the notes', '/compact', 'Go on\n\nThen stop']);
});

test('a message queued in another permission mode goes together with those after it in that mode', () => {
  // Given
  const queue = new MessageQueue([queued('a', 'Plan it', { mode: 'manual' }), queued('b', 'Build it'), queued('c', 'Test it')]);

  // When
  const texts = turns(queue);

  // Then
  assert.deepEqual(texts, ['Plan it', 'Build it\n\nTest it']);
});

test('a message queued with another model picked goes together with those after it with that model', () => {
  // Given
  const opus = { model: 'opus', effort: 'high' };
  const sonnet = { model: 'sonnet', effort: 'high' };
  const queue = new MessageQueue([queued('a', 'Plan it', { pick: opus }), queued('b', 'Build it', { pick: sonnet }), queued('c', 'Test it', { pick: sonnet })]);

  // When
  const texts = turns(queue);

  // Then
  assert.deepEqual(texts, ['Plan it', 'Build it\n\nTest it']);
});

test('messages queued before and after one of claude\'s own commands switched its effort level go apart, whatever level was picked for them', () => {
  // Given
  const before = { effort: 'high' };
  const after = { effort: 'high', afterSwitch: 'to-max' };
  const queue = new MessageQueue([queued('a', 'Plan it', { pick: before }), queued('b', 'Build it', { pick: after }), queued('c', 'Test it', { pick: after })]);

  // When
  const texts = turns(queue);

  // Then
  assert.deepEqual(texts, ['Plan it', 'Build it\n\nTest it']);
});

test('messages going together go with the model and effort level they were queued with', () => {
  // Given
  const pick = { model: 'sonnet', effort: 'low' };
  const queue = new MessageQueue([queued('a', 'Fix the test', { pick }), queued('b', 'Then the build', { pick })]);

  // When
  const next = queue.next();

  // Then
  assert.deepEqual(next?.pick, pick);
});

test('the message you are editing holds the queue, and goes with the rest once the edit is done', () => {
  // Given
  const queue = new MessageQueue([queued('a', 'First'), queued('b', 'Second'), queued('c', 'Third')]).withEdit('b');

  // When
  const whileEditing = turns(queue);
  const onceDone = turns(queue.withoutNext().withoutEdit());

  // Then
  assert.deepEqual([whileEditing, onceDone], [['First'], ['Second\n\nThird']]);
});

test('the next message goes unless there is none, you are editing it, or the latest answer was an error', () => {
  // Given
  const queue = waiting();
  const inLine = queue.withNextInLine(5_000);

  // When
  const goes = [
    queue.nextGoes(false),
    new MessageQueue().nextGoes(false),
    queue.withEdit('a').nextGoes(false),
    queue.withEdit('b').nextGoes(false),
    queue.nextGoes(true),
    inLine.nextGoes(true),
  ];

  // Then
  assert.deepEqual(goes, [true, false, false, true, false, true]);
});

test("what goes next waits for the session's turn to run as the one message it goes as, before the rest", () => {
  // Given
  const later = queued('d', 'Later', { held: true });
  const queue = new MessageQueue([...released(), later]);

  // When
  const inLine = queue.withNextInLine(5_000);

  // Then
  const first = {
    id: 'a',
    text: 'Fix the test\n\nThen the build\n\nAnd the notes',
    files: [file('error.png'), file('notes.txt')],
    permissionMode: 'auto',
    pick: {},
    sentAt: 5_000,
  };
  assert.deepEqual(inLine.messages(), [first, later]);
});

test("a message that waits for the session's turn already goes on waiting as it is", () => {
  // Given
  const queue = new MessageQueue([queued('a', 'First', { held: true, sentAt: 5_000 }), queued('b', 'Second')]);

  // When
  const again = queue.withNextInLine(9_000);

  // Then
  assert.equal(again, queue);
});

test("messages released with one that waits for the session's turn wait as one with it, from when it was sent", () => {
  // Given
  const queue = new MessageQueue([queued('a', 'First', { sentAt: 5_000 }), queued('b', 'Second')]);

  // When
  const inLine = queue.withNextInLine(9_000);

  // Then
  const expected = [{ id: 'a', text: 'First\n\nSecond', files: [], permissionMode: 'auto', pick: {}, sentAt: 5_000 }];
  assert.deepEqual(inLine.messages(), expected);
});

test("a message that waits for the session's turn goes on its own, even before released ones", () => {
  // Given
  const queue = new MessageQueue([queued('a', 'First', { held: true, sentAt: 5_000 }), queued('b', 'Second'), queued('c', 'Third')]);

  // When
  const texts = turns(queue);

  // Then
  assert.deepEqual(texts, ['First', 'Second\n\nThird']);
});

test("the message in line is the first, once it waits for the session's turn and you aren't editing it", () => {
  // Given
  const queue = waiting();
  const inLine = queue.withNextInLine(5_000);

  // When
  const found = [queue, inLine, inLine.withEdit('a'), new MessageQueue()].map((each) => each.inLine()?.id);

  // Then
  assert.deepEqual(found, [undefined, 'a', undefined, undefined]);
});

test('stopping takes back every message but the one you are editing', () => {
  // Given
  const queue = new MessageQueue(released()).withEdit('b');

  // When
  const [back, left] = [queue.toTakeBack().map((message) => message.id), ids(queue.withoutTakenBack())];

  // Then
  assert.deepEqual([back, left], [['a', 'c'], ['b']]);
});

test('a stop releases every message waiting', () => {
  // Given
  const queue = waiting();

  // When
  const texts = turns(queue.released());

  // Then
  assert.deepEqual(texts, ['First\n\nSecond']);
});

test('a stop leaves a queue it has released already, and an empty one, as they are', () => {
  // Given
  const queues = [waiting().released(), new MessageQueue()];

  // When
  const again = queues.map((queue) => queue.released());

  // Then
  assert.deepEqual(again.map((queue, index) => queue === queues[index]), [true, true]);
});

test('a message is queued after the others, and those to go first before them', () => {
  // Given
  const queue = waiting();

  // When
  const longer = queue.withLast(queued('c', 'Third')).withFirst(queued('d', 'Sooner'), queued('e', 'Soon'));

  // Then
  assert.deepEqual(ids(longer), ['d', 'e', 'a', 'b', 'c']);
});

test('a message out of the queue is edited no more, and an edit of another goes on', () => {
  // Given
  const queue = waiting().withEdit('a');

  // When
  const edited = [queue.without('a'), queue.without('b')].map((each) => each.edited()?.id);

  // Then
  assert.deepEqual(edited, [undefined, 'a']);
});

test('messages are dragged into another order, after one the queue is not shown with', () => {
  // Given
  const queue = new MessageQueue([queued('a', 'In line'), queued('b', 'Second'), queued('c', 'Third'), queued('d', 'Fourth')]);

  // When
  const reordered = queue.reordered(['d', 'b', 'c']);

  // Then
  assert.deepEqual(ids(reordered), ['a', 'd', 'b', 'c']);
});

test('saving an edit changes the text and files of the message, and ends the edit', () => {
  // Given
  const queue = waiting().withEdit('b');

  // When
  const saved = queue.withSavedEdit({ text: 'Second, again', files: [file('notes.txt')] });

  // Then
  const expected = [queued('a', 'First', { held: true }), queued('b', 'Second, again', { files: [file('notes.txt')] })];
  assert.deepEqual([saved.messages(), saved.edited()], [expected, undefined]);
});

test('beginning an edit, or cancelling it, leaves the list of messages the same one', () => {
  // Given
  const queue = waiting();

  // When
  const edits = [queue.withEdit('a'), queue.withEdit('a').withoutEdit()];

  // Then
  assert.deepEqual(edits.map((each) => each.messages() === queue.messages()), [true, true]);
});
