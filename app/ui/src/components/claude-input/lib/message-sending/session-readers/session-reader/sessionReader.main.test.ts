// Tests for what reads what you send a session from the event bus (sessionReader.main.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { EventBus } from '../../../../../../../../host/src/event-bus/eventBus.ts';
import { MockChatPage } from '../../../chat-page/mockChatPage.main.ts';
import { ChatRuns } from '../../../chat-runs/chatRuns.main.ts';
import { MessageSentEvent } from '../../bus-events/messageSentEvent.main.ts';
import { PermissionAnsweredEvent } from '../../bus-events/permissionAnsweredEvent.main.ts';
import { SessionInputEvent } from '../../bus-events/sessionInputEvent.main.ts';
import { SessionReader } from './sessionReader.main.ts';

// A message you've sent the session of the tab with the ID tabId.
function messageTo(tabId: number) {
  const request = { runId: `run-${tabId}`, tabId, prompt: 'Water the beds', permissionMode: 'auto', pick: {}, files: [], formerFolders: [], sentAt: 1000 };
  return new MessageSentEvent(new MockChatPage(tabId), request);
}

// The reader of the session of the tab with the ID 1, its bus, and the events it has handed on.
function reader() {
  const bus = new EventBus();
  const dispatched: SessionInputEvent[] = [];
  return { bus, dispatched, session: new SessionReader(1, bus, (event) => dispatched.push(event)) };
}

// A run that Claude works on in that session, until the test t is done, and your answer to what
// it asked there.
function answerInRun(t: TestContext) {
  const run = ChatRuns.start(new MockChatPage(1), 'run-1');
  t.after(() => ChatRuns.forgetTab(1));
  return { run, answer: new PermissionAnsweredEvent(run, 'r1', 'allow') };
}

test("reads nothing while its session isn't active, and leaves what you sent on the bus", () => {
  // Given
  const { bus, dispatched, session } = reader();
  const message = messageTo(1);
  bus.publish(message);

  // When
  session.read();

  // Then
  assert.deepEqual([dispatched, bus.read(SessionInputEvent)], [[], [message]]);
});

test('hands on what you sent its session once that is active, and takes it off the bus', () => {
  // Given
  const { bus, dispatched, session } = reader();
  const [message, toAnother] = [messageTo(1), messageTo(2)];
  bus.publish(message);
  bus.publish(toAnother);
  session.setActive(true);

  // When
  session.read();

  // Then
  assert.deepEqual([dispatched, bus.read(SessionInputEvent)], [[message], [toAnother]]);
});

test('leaves an event on the bus until it has handed it on', () => {
  // Given
  const bus = new EventBus();
  const onBus: number[] = [];
  const session = new SessionReader(1, bus, () => onBus.push(bus.read(SessionInputEvent).length));
  bus.publish(messageTo(1));
  session.setActive(true);

  // When
  session.read();

  // Then
  assert.deepEqual(onBus, [1]);
});

test('while Claude works on a run in its session, has only your answers to read', (t) => {
  // Given
  const { bus, session } = reader();
  const { answer } = answerInRun(t);
  bus.publish(messageTo(1));
  bus.publish(answer);

  // When
  const unread = session.unread();

  // Then
  assert.deepEqual(unread, [answer]);
});

test('once the run has ended, has your message to read', (t) => {
  // Given
  const { bus, session } = reader();
  const { run, answer } = answerInRun(t);
  const message = messageTo(1);
  bus.publish(answer);
  bus.publish(message);
  run.end({ reply: 'The beds are watered.' });

  // When
  const unread = session.unread();

  // Then
  assert.deepEqual(unread, [message]);
});

test('takes back your message, and leaves your answers and what you sent others', (t) => {
  // Given
  const { bus, session } = reader();
  const { answer } = answerInRun(t);
  const toAnother = messageTo(2);
  for (const event of [messageTo(1), answer, toAnother]) bus.publish(event);

  // When
  const taken = [session.takeBack(), session.takeBack()];

  // Then
  assert.deepEqual([taken, bus.read(SessionInputEvent)], [[true, false], [answer, toAnother]]);
});
