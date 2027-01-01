// Tests for the state of each session as the app has it (sessionStatePublisher.main.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { EventBus } from '../../../../../../host/src/event-bus/eventBus.ts';
import { Wait } from '../../../../../../host/src/test-helpers/wait.ts';
import { MockChatPage } from '../chat-page/mockChatPage.main.ts';
import { ChatRuns } from '../chat-runs/chatRuns.main.ts';
import { SessionStateChangedEvent } from './bus-events/sessionStateChangedEvent.main.ts';
import { SessionStatePublisher } from './sessionStatePublisher.main.ts';

// The states of the session of the tab with the ID 1, which has no run once the test t is done,
// and what's published of them: each state it goes to, after the one it was in.
function published(t: TestContext) {
  const bus = new EventBus();
  const changes: string[] = [];
  bus.subscribe(SessionStateChangedEvent, ({ tabId, previousState, state }) => {
    changes.push(`${tabId}: ${previousState}, ${state}`);
  });
  t.after(() => ChatRuns.forgetTab(1));
  return { states: new SessionStatePublisher(bus), changes };
}

test('publishes each state a session goes through, once', async (t) => {
  // Given
  const { states, changes } = published(t);
  const run = ChatRuns.start(new MockChatPage(1), 'run-1');
  states.update(1);

  // When
  run.showPermissions([{ id: 'r1', tool: 'Bash', question: 'Do you want to run this command?' }]);
  states.update(1);
  states.update(1);
  run.showPermissions([]);
  states.update(1);
  run.end({ reply: 'The beds are watered.' });
  states.update(1);
  await Wait.until(() => changes.length === 4);

  // Then
  assert.deepEqual(changes, ['1: idle, running', '1: running, requires_action', '1: requires_action, running', '1: running, idle']);
});

test('a session whose run has ended still runs while the page has it at work, as with work in the background', async (t) => {
  // Given
  const { states } = published(t);
  const run = ChatRuns.start(new MockChatPage(1), 'run-1');
  states.updateAtWork([1]);
  run.end({ reply: 'The beds are watered.' });

  // When
  const stateSeen = [[1], []].map((atWork) => {
    states.updateAtWork(atWork);
    return states.of(1);
  });

  // Then
  assert.deepEqual(stateSeen, [SessionStateChangedEvent.RUNNING, SessionStateChangedEvent.IDLE]);
});

test('a session is idle before your first message, and once its tab is deleted', (t) => {
  // Given
  const { states } = published(t);
  const before = states.of(1);
  states.updateAtWork([1]);

  // When
  states.forget(1);

  // Then
  assert.deepEqual([before, states.of(1)], [SessionStateChangedEvent.IDLE, SessionStateChangedEvent.IDLE]);
});
