// Tests for the commands a chat has run in the background (BackgroundCommands in
// backgroundCommands.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { BackgroundCommand, ChatMessage, Step, ToolStep } from '../../../lib/bridge.ts';
import { BackgroundCommands } from './backgroundCommands.ts';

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

test("a chat's commands in the background are those whose steps ran there, the first started first", () => {
  const messages = [{ role: 'user', text: 'Go', at: 1 } satisfies ChatMessage, answer([command('a', FAILED), command('b')])];
  const live = [command('c', RUNNING)];
  assert.deepEqual(
    BackgroundCommands.ofChat(messages, live).map((each) => each.id),
    ['a', 'c'],
  );
  assert.deepEqual(
    BackgroundCommands.ofChat(messages, null).map((each) => each.id),
    ['a'],
  );
});

test('the summary counts those running, says one failed once none runs, and is nothing before any', () => {
  assert.equal(BackgroundCommands.summary([]), undefined);
  const running = command('a', RUNNING);
  const failed = command('b', FAILED);
  if (!BackgroundCommands.isCommandCall(running) || !BackgroundCommands.isCommandCall(failed)) throw new Error('not commands');
  assert.deepEqual(BackgroundCommands.summary([running, failed]), { running: 1, state: 'running' });
  assert.deepEqual(BackgroundCommands.summary([failed]), { running: 0, state: 'failed' });
});

test('a state in words gives the exit code once the command has exited', () => {
  assert.equal(BackgroundCommands.stateText(RUNNING), 'Running');
  assert.equal(BackgroundCommands.stateText(FAILED), 'Exited 1');
  assert.equal(BackgroundCommands.stateText({ startedAt: 0, state: 'finished', exitCode: 0 }), 'Exited 0');
  assert.equal(BackgroundCommands.stateText({ startedAt: 0, state: 'finished' }), 'Finished');
  assert.equal(BackgroundCommands.stateText({ startedAt: 0, state: 'stopped' }), 'Stopped');
});

test('how long a command ran counts up while it runs, and stops at its end', () => {
  assert.equal(BackgroundCommands.ranFor(RUNNING, 4000), 3000);
  assert.equal(BackgroundCommands.ranFor(FAILED, 99_000), 13_000);
  assert.equal(BackgroundCommands.ranFor({ startedAt: 0, state: 'stopped' }, 5000), undefined);
});

test('a command is named by its description, or else its command line', () => {
  assert.equal(BackgroundCommands.nameOf(command('a', RUNNING, 'Run the tests')), 'Run the tests');
  assert.equal(BackgroundCommands.nameOf(command('a', RUNNING, '  ')), 'npm run dev');
});

test('a chat opens with each command that was running stopped, and leaves the rest as they were', () => {
  const kept = answer([command('a', FAILED)]);
  const messages = [kept, answer([command('b', RUNNING)])];
  const opened = BackgroundCommands.withStopped(messages);
  assert.equal(opened[0], kept);
  const step = opened[1].role === 'user' ? undefined : opened[1].steps?.[0];
  assert.equal(step?.type === 'tool' ? step.background?.state : undefined, 'stopped');
});
