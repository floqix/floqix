// Tests for the commands a chat has run in the background (BackgroundCommands in
// backgroundCommands.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { BackgroundCommand, ChatMessage, Step, ToolStep } from '../../../lib/bridge.ts';
import { StepKinds } from '../../../lib/stepKinds.ts';
import { BackgroundCommands } from './backgroundCommands.ts';
import { SummaryStates } from './summary-state/summaryStates.ts';

// A command's step, run in the background when it has background.
function command(id: string, background?: BackgroundCommand, description = 'Start the dev server'): ToolStep {
  return { id, type: 'tool', tool: 'Bash', kind: 'command', status: 'done', input: { command: 'npm run dev', description }, ...(background && { background }) };
}

// An answer that took these steps.
function answer(steps: Step[]): ChatMessage {
  return { role: 'claude', text: 'Started.', at: 2000, workedMs: 1000, answerId: 'answer-1', steps };
}

const RUNNING: BackgroundCommand = { taskId: 'b1', startedAt: 1000, state: 'running' };
const FAILED: BackgroundCommand = { taskId: 'b2', startedAt: 1000, endedAt: 14_000, state: 'failed', exitCode: 1 };

// A chat's conversation as it was saved: an answer whose command had failed (kept), and
// one whose command was still running.
function saved() {
  const kept = answer([command('a', FAILED)]);
  return { kept, messages: [kept, answer([command('b', RUNNING)])] };
}

test("a chat's commands in the background are those whose steps ran there, the first started first", () => {
  // Given
  const messages = [{ role: 'user', text: 'Go', at: 1 } satisfies ChatMessage, answer([command('a', FAILED), command('b')])];
  // The steps of the turn under way, and none, as between turns.
  const turns = [[command('c', RUNNING)], undefined];

  // When
  const commands = turns.map((live) => BackgroundCommands.ofChat(messages, live).map((each) => each.id));

  // Then
  assert.deepEqual(commands, [['a', 'c'], ['a']]);
});

test('the summary counts those running, says one failed once none runs, and is nothing before any', () => {
  // Given
  const running = command('a', RUNNING);
  const failed = command('b', FAILED);
  if (!BackgroundCommands.isBackgroundCommandCall(running) || !BackgroundCommands.isBackgroundCommandCall(failed)) throw new Error('not commands');
  const chats = [[], [running, failed], [failed]];

  // When
  const summaries = chats.map(BackgroundCommands.summary);

  // Then
  assert.deepEqual(summaries, [undefined, { running: 1, state: SummaryStates.RUNNING }, { running: 0, state: SummaryStates.FAILED }]);
});

test('a list of commands has those running first, the first started first, then those that failed, then the rest, the last to end first', () => {
  // Given
  const steps = [
    command('finished early', { startedAt: 1000, endedAt: 2000, state: 'finished', exitCode: 0 }),
    command('running second', { startedAt: 3000, state: 'running' }),
    command('failed', { startedAt: 1000, endedAt: 1500, state: 'failed', exitCode: 1 }),
    command('running first', { startedAt: 2000, state: 'running' }),
    command('stopped late', { startedAt: 1000, endedAt: 5000, state: 'stopped' }),
  ];
  const commands = steps.filter(BackgroundCommands.isBackgroundCommandCall);

  // When
  const listed = BackgroundCommands.inListOrder(commands).map((each) => each.id);

  // Then
  assert.deepEqual(listed, ['running first', 'running second', 'failed', 'stopped late', 'finished early']);
});

test('a state in words gives the exit code once the command has exited', () => {
  // Given
  const commands: BackgroundCommand[] = [
    RUNNING,
    FAILED,
    { startedAt: 0, state: 'finished', exitCode: 0 },
    { startedAt: 0, state: 'finished' },
    { startedAt: 0, state: 'stopped' },
  ];

  // When
  const states = commands.map(BackgroundCommands.stateText);

  // Then
  assert.deepEqual(states, ['Running', 'Exited 1', 'Exited 0', 'Finished', 'Stopped']);
});

test('how long a command ran counts up while it runs, and stops at its end', () => {
  // Given
  // Each command, with the time it is now.
  const commands: [BackgroundCommand, number][] = [
    [RUNNING, 4000],
    [FAILED, 99_000],
    [{ startedAt: 0, state: 'stopped' }, 5000],
  ];

  // When
  const times = commands.map(([each, now]) => BackgroundCommands.ranFor(each, now));

  // Then
  assert.deepEqual(times, [3000, 13_000, undefined]);
});

test('a command is named by its description, or else its command line', () => {
  // Given
  const commands = [command('a', RUNNING, 'Run the tests'), command('a', RUNNING, '  ')];

  // When
  const names = commands.map(BackgroundCommands.nameOf);

  // Then
  assert.deepEqual(names, ['Run the tests', 'npm run dev']);
});

test('a chat opens with each command that was running stopped', () => {
  // Given
  const { messages } = saved();

  // When
  const [, opened] = BackgroundCommands.withStopped(messages);

  // Then
  const step = opened.role === 'user' ? undefined : opened.steps?.[0];
  assert.equal(step && StepKinds.isTool(step) ? step.background?.state : undefined, 'stopped');
});

test('a chat opens with the rest of its messages as they were', () => {
  // Given
  const { kept, messages } = saved();

  // When
  const [opened] = BackgroundCommands.withStopped(messages);

  // Then
  assert.equal(opened, kept);
});
