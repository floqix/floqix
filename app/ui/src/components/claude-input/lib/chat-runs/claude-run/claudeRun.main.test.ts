// Tests for a run of a chat's claude (claudeRun.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AnswerRunEvent, PermissionRequest, RunEvent, RunRunEvent, TextStep } from '../../../../../lib/bridge.ts';
import { MockChatPage } from '../../chat-page/mockChatPage.main.ts';
import type { RunningClaude } from '../../interfaces/RunningClaude.main.ts';
import { ClaudeRun } from './claudeRun.main.ts';

// A claude that works on a run, which keeps what it's handed (handed), and waits on you for the
// request r1 alone.
class RecordingClaude implements RunningClaude {
  readonly handed: unknown[][] = [];

  steer(...message: unknown[]) {
    this.handed.push(['steer', ...message]);
  }

  interrupt() {
    this.handed.push(['interrupt']);
  }

  answerPermission(requestId: string, decision: string) {
    this.handed.push(['permission', requestId, decision]);
    return requestId === 'r1';
  }

  answerQuestions(requestId: string, reply: object) {
    this.handed.push(['questions', requestId, reply]);
    return requestId === 'r1';
  }
}

// A step Claude takes, and a request that waits on you.
const STEP: TextStep = { type: 'text', id: 's1', text: 'Reading the notes.' };
const REQUEST: PermissionRequest = { id: 'r1', tool: 'Bash', question: 'Do you want to run this command?' };

// Whether event is an answer of a run, or a whole run.
function isAnswer(event: RunEvent): event is AnswerRunEvent {
  return event.type === 'answer';
}

function isRun(event: RunEvent): event is RunRunEvent {
  return event.type === 'run';
}

// A run that claude hasn't started on yet, in the chat of the tab with the ID 1.
function newRun() {
  const page = new MockChatPage(1);
  return { page, run: new ClaudeRun(page, 'run-1') };
}

// A run that claude works on.
function runUnderWay() {
  const { page, run } = newRun();
  const claude = new RecordingClaude();
  run.workedOnBy(claude);
  return { page, run, claude };
}

test('a stop before claude has the message holds, and interrupts nothing', () => {
  // Given
  const { page, run } = newRun();

  // When
  const stopped = run.stop();

  // Then
  assert.deepEqual({ stopped, stopping: run.isStopping(), events: page.events }, { stopped: true, stopping: true, events: [] });
});

test('stopping a run that waits its turn drops it', (t) => {
  // Given
  const { run } = newRun();
  const drop = t.mock.fn();
  run.waitsInLine(drop);

  // When
  run.stop();

  // Then
  assert.equal(drop.mock.callCount(), 1);
});

test('a stop once claude is about to start on a run that waited drops nothing', (t) => {
  // Given
  const { run } = newRun();
  const drop = t.mock.fn();
  run.waitsInLine(drop);
  run.leavesLine();

  // When
  run.stop();

  // Then
  assert.deepEqual({ dropped: drop.mock.callCount(), stopping: run.isStopping() }, { dropped: 0, stopping: true });
});

test('stopping a run that claude works on interrupts claude', () => {
  // Given
  const { run, claude } = runUnderWay();

  // When
  run.stop();

  // Then
  assert.deepEqual(claude.handed, [['interrupt']]);
});

test("a run that has had its last answer can't be stopped", () => {
  // Given
  const { run, claude } = runUnderWay();
  run.end({ reply: 'Done.' });

  // When
  const stopped = run.stop();

  // Then
  assert.deepEqual({ stopped, handed: claude.handed }, { stopped: false, handed: [] });
});

test('a message joins a run while claude works on it', () => {
  // Given
  const { run, claude } = runUnderWay();

  // When
  const joined = run.steer('m1', 'And the dates?');

  // Then
  assert.deepEqual({ joined, handed: claude.handed }, { joined: true, handed: [['steer', 'm1', 'And the dates?']] });
});

test("a message can't join a run that claude hasn't started on, or has finished", () => {
  // Given
  const { run: waiting } = newRun();
  const { run: finished } = runUnderWay();
  finished.end({ reply: 'Done.' });

  // When
  const joined = [waiting, finished].map((run) => run.steer('m1', 'And the dates?'));

  // Then
  assert.deepEqual(joined, [false, false]);
});

test('your answers go to claude, which says whether it waited on them', () => {
  // Given
  const { run } = runUnderWay();

  // When
  const waited = [run.answerPermission('r1', 'allow'), run.answerPermission('r2', 'allow'), run.answerQuestions('r1', { reply: 'Neither.' })];

  // Then
  assert.deepEqual(waited, [true, false, true]);
});

test('claude waits on you in a run while a request of its does', () => {
  // Given
  const { run } = runUnderWay();

  // When
  const asks = [[REQUEST], []].map((requests) => {
    run.showPermissions(requests);
    return run.asks();
  });

  // Then
  assert.deepEqual(asks, [true, false]);
});

test('claude waits on you for each of its requests, until you stop it', () => {
  // Given
  const { run } = runUnderWay();
  run.showPermissions([REQUEST, { ...REQUEST, id: 'r2' }]);
  const before = run.asked();

  // When
  run.stop();

  // Then
  assert.deepEqual([before, run.asked()], [['r1', 'r2'], []]);
});

test('a run keeps which of its requests claude has your answer to', () => {
  // Given
  const { run } = runUnderWay();
  run.answerPermission('r1', 'allow');
  run.answerPermission('r2', 'allow');

  // When
  const has = ['r1', 'r2'].map((requestId) => run.hasAnswerTo(requestId));

  // Then
  assert.deepEqual(has, [true, false]);
});

test('a listener hears each time what claude waits on you for changes, and once the run ends', () => {
  // Given
  const { run } = runUnderWay();
  const heard: boolean[][] = [];
  run.onChange(() => heard.push([run.atWork(), run.asks()]));

  // When
  run.showPermissions([REQUEST]);
  run.showStep(STEP);
  run.showPermissions([]);
  run.answer({ reply: 'First.' });
  run.end({ reply: 'Last.' });

  // Then
  assert.deepEqual(heard, [[true, true], [true, false], [false, false]]);
});

test('a step that changes takes the place of what it was', () => {
  // Given
  const { run } = runUnderWay();
  const changed: TextStep = { type: 'text', id: 's1', text: 'Reading the notes again.' };
  run.showStep(STEP);

  // When
  run.showStep(changed);

  // Then
  assert.deepEqual(run.steps(), [changed]);
});

test("an answer is told to the chat with the run's next ID and when claude started on it", () => {
  // Given
  const { page, run } = runUnderWay();
  run.answer({ reply: 'First.' });

  // When
  run.end({ reply: 'Last.' }, 5000);

  // Then
  const first = page.events.at(0);
  const startedAt = first && isAnswer(first) ? first.answer.at : undefined;
  assert.deepEqual(page.events.at(1), { type: 'answer', runId: 'run-1', answer: { reply: 'Last.', id: 'run-1:1', startedAt, at: 5000, final: true } });
});

test('an answer ends what you stopped', () => {
  // Given
  const { run } = runUnderWay();
  run.stop();

  // When
  run.answer({ stopped: true });

  // Then
  assert.equal(run.isStopping(), false);
});

test('a stop you asked for while an answer was held back is for the turn after it', () => {
  // Given
  const { run } = runUnderWay();
  run.stop();

  // When
  run.answerHeldBack({ reply: 'Done.' }, 5000);

  // Then
  assert.equal(run.isStopping(), true);
});

test('a chat that starts over is told of the run with the answers it may not have', () => {
  // Given
  const { run } = runUnderWay();
  run.end({ reply: 'Done.' }, 5000);
  const page = new MockChatPage(1);

  // When
  run.replay(page);

  // Then
  const [event] = page.events;
  assert.deepEqual(isRun(event) ? { finished: event.finished, replies: event.answers.map((answer) => answer.reply) } : event, { finished: true, replies: ['Done.'] });
});

test('a run is done with once its last answer has been saved', () => {
  // Given
  const { run } = runUnderWay();
  run.answer({ reply: 'First.' });
  run.end({ reply: 'Last.' });

  // When
  const done = [new Set(['run-1:0']), new Set(['run-1:0', 'run-1:1'])].map((saved) => run.forgetSaved(saved));

  // Then
  assert.deepEqual(done, [false, true]);
});

test('a run taken up as it was kept goes on numbering its answers where it was', () => {
  // Given
  const page = new MockChatPage(1);
  const { run } = runUnderWay();
  run.answer({ reply: 'First.' });

  // When
  new ClaudeRun(page, 'run-1', run.kept()).end({ reply: 'Last.' });

  // Then
  assert.deepEqual(page.events.map((event) => (isAnswer(event) ? event.answer.id : event.type)), ['run-1:1']);
});
