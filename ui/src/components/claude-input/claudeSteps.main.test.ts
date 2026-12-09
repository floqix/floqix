// Tests for how the steps Claude takes are read from claude's output (ClaudeSteps in
// claudeSteps.main.ts), for a subagent's steps above all. The messages are written as
// claude prints them in stream-json. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Step, ToolStep } from '../../lib/bridge.ts';
import type { ContentBlock } from './ClaudeInput.main.ts';
import type { StreamMessage } from './lib/interfaces/StreamMessage.main.ts';
import { ClaudeSteps } from './claudeSteps.main.ts';
import type { ToolUseResult } from './lib/interfaces/ToolUseResult.main.ts';

let uuid = 0;

// A message of Claude's with these blocks, from the subagent started by the call with
// the ID parent when there is one.
function assistant(content: ContentBlock[], parent: string | null = null): StreamMessage {
  uuid += 1;
  return { type: 'assistant', uuid: `uuid-${uuid}`, parent_tool_use_id: parent, message: { content } };
}

// A tool call, as a block of one of Claude's messages.
function call(id: string, name: string, input: Record<string, unknown>): ContentBlock {
  return { type: 'tool_use', id, name, input };
}

// What came of the call with this ID, as claude reports it.
function result(
  id: string,
  content: string | ContentBlock[],
  { parent = null, isError = false, details }: { parent?: string | null; isError?: boolean; details?: ToolUseResult } = {},
): StreamMessage {
  return {
    type: 'user',
    parent_tool_use_id: parent,
    message: { content: [{ type: 'tool_result', tool_use_id: id, content, is_error: isError }] },
    ...(details && { tool_use_result: details }),
  };
}

// The prompt a subagent was given, which claude prints as the subagent's first message.
function prompt(text: string, parent: string): StreamMessage {
  return { type: 'user', parent_tool_use_id: parent, message: { content: [{ type: 'text', text }] } };
}

// What claude says as a subagent starts.
function taskStarted(parent: string, isBackgrounded: boolean): StreamMessage {
  return { type: 'system', subtype: 'task_started', tool_use_id: parent, is_backgrounded: isBackgrounded };
}

// The one step a read gave, as a tool call.
function only(steps: Step[]): ToolStep {
  assert.equal(steps.length, 1);
  assert.equal(steps[0].type, 'tool');
  return steps[0] as ToolStep;
}

const AGENT = call('agent-1', 'Agent', { description: 'Say hello', prompt: 'Run echo hello, then report what it printed.', run_in_background: false });

test("an agent call keeps its description and prompt, and its subagent's steps come under it", () => {
  const steps = new ClaudeSteps();
  const { agent: details, ...started } = only(steps.read(assistant([AGENT])));
  assert.deepEqual(started, {
    id: 'agent-1',
    type: 'tool',
    tool: 'Agent',
    kind: 'agent',
    status: 'running',
    input: { description: 'Say hello', prompt: 'Run echo hello, then report what it printed.' },
  });
  assert.equal(details?.background, false);
  assert.equal(typeof details?.startedAt, 'number');
  steps.read(taskStarted('agent-1', false));
  assert.deepEqual(steps.read(prompt('Run echo hello, then report what it printed.', 'agent-1')), []);

  const command = only(steps.read(assistant([call('bash-1', 'Bash', { command: 'echo hello', description: 'Print hello' })], 'agent-1')));
  assert.equal(command.parent, 'agent-1');
  assert.equal(command.kind, 'command');
  const ran = only(steps.read(result('bash-1', 'hello', { parent: 'agent-1' })));
  assert.equal(ran.status, 'done');
  assert.equal(ran.output, 'hello');
  assert.equal(ran.parent, 'agent-1');

  const done = only(steps.read(result('agent-1', [{ type: 'text', text: 'It printed hello.' }])));
  assert.equal(done.status, 'done');
  assert.equal(done.result, 'It printed hello.');
  assert.equal(done.parent, undefined);
  assert.deepEqual(
    steps.take('Done.').map((step) => step.id),
    ['agent-1', 'bash-1'],
  );
});

test("a subagent's text is one of its steps, and isn't taken for the reply", () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(assistant([{ type: 'text', text: 'Done.' }], 'agent-1'));
  steps.read(result('agent-1', 'Done.'));
  const taken = steps.take('Done.');
  assert.deepEqual(
    taken.map((step) => [step.type, step.parent]),
    [
      ['tool', undefined],
      ['text', 'agent-1'],
    ],
  );
});

test('a subagent that runs in the background keeps its steps to itself', () => {
  const asked = new ClaudeSteps();
  asked.read(assistant([call('agent-2', 'Agent', { description: 'Look around', prompt: 'Look around.', run_in_background: true })]));
  assert.deepEqual(asked.read(assistant([call('read-1', 'Read', { file_path: 'a.txt' })], 'agent-2')), []);

  const moved = new ClaudeSteps();
  moved.read(assistant([call('agent-3', 'Agent', { description: 'Look around', prompt: 'Look around.' })]));
  moved.read(taskStarted('agent-3', true));
  assert.deepEqual(moved.read(assistant([call('read-2', 'Read', { file_path: 'a.txt' })], 'agent-3')), []);
});

test('steps that come once the agent call is over stay out', () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(result('agent-1', 'Launched in the background.'));
  assert.deepEqual(steps.read(assistant([call('read-3', 'Read', { file_path: 'a.txt' })], 'agent-1')), []);
  assert.deepEqual(steps.read(assistant([call('read-4', 'Read', { file_path: 'a.txt' })], 'unknown-call')), []);
});

test('an agent that a subagent starts shows as its step, without steps of its own', () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  const nested = only(steps.read(assistant([call('agent-4', 'Agent', { description: 'Dig deeper', prompt: 'Dig deeper.' })], 'agent-1')));
  assert.equal(nested.kind, 'agent');
  assert.equal(nested.parent, 'agent-1');
  assert.deepEqual(steps.read(assistant([call('read-5', 'Read', { file_path: 'a.txt' })], 'agent-4')), []);
});

test('a long prompt is cut short, and says so', () => {
  const steps = new ClaudeSteps();
  const agent = only(steps.read(assistant([call('agent-5', 'Task', { description: 'Long', prompt: 'x'.repeat(9000) })])));
  assert.equal(agent.kind, 'agent');
  assert.equal((agent.input.prompt as string).length, 8 * 1024);
  assert.equal(agent.input.promptCut, true);
});

test("a subagent's edit shows the change it asked for, as its result comes without one", () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(assistant([call('edit-1', 'Edit', { file_path: 'C:\\work\\notes.txt', old_string: 'one\ntwo', new_string: 'one\n2\nthree' })], 'agent-1'));
  const edited = only(steps.read(result('edit-1', 'The file was updated.', { parent: 'agent-1' })));
  assert.equal(edited.file?.path, 'C:\\work\\notes.txt');
  assert.equal(edited.file?.patch, '-one\n-two\n+one\n+2\n+three');
  assert.equal(edited.file?.additions, 3);
  assert.equal(edited.file?.deletions, 2);
});

test("an edit's result keeps its own hunks when claude reports them", () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([call('edit-2', 'Edit', { file_path: 'notes.txt', old_string: 'two', new_string: '2' })]));
  const details = { filePath: 'notes.txt', structuredPatch: [{ oldStart: 2, oldLines: 1, newStart: 2, newLines: 1, lines: ['-two', '+2'] }] };
  const edited = only(steps.read(result('edit-2', 'The file was updated.', { details })));
  assert.equal(edited.file?.patch, '@@ -2,1 +2,1 @@\n-two\n+2');
});

// Claude starting a command, and claude failing it as it does once you stop Claude while
// the command runs, with its note for Claude.
const COMMAND = call('command-1', 'Bash', { command: 'sleep 20', description: 'Wait 20 seconds' });
const STOP_NOTE = "The user doesn't want to proceed with this tool use. The tool use was rejected.";

test('a call that claude fails once you stop Claude is stopped, without its note', () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([COMMAND]));
  steps.stop();
  const stopped = only(steps.read(result('command-1', STOP_NOTE, { isError: true })));
  assert.equal(stopped.status, 'stopped');
  assert.equal(stopped.output, undefined);
  assert.equal(only(steps.take()).status, 'stopped');
});

test('a call that fails without a stop has failed', () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([COMMAND]));
  assert.equal(only(steps.read(result('command-1', STOP_NOTE, { isError: true }))).status, 'failed');
});

test("a call still running when you stop Claude, such as a subagent's, is stopped once the steps are taken", () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(assistant([call('read-1', 'Read', { file_path: 'notes.txt' })], 'agent-1'));
  steps.stop();
  assert.deepEqual(
    steps.take().map((step) => (step as ToolStep).status),
    ['stopped', 'stopped'],
  );
});

test('without a stop, a call taken with no result is still running', () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([COMMAND]));
  assert.equal(only(steps.take()).status, 'running');
});

test('taking the steps ends the stop, so the next answer is followed as usual', () => {
  const steps = new ClaudeSteps();
  steps.stop();
  steps.take();
  steps.read(assistant([COMMAND]));
  assert.equal(only(steps.read(result('command-1', STOP_NOTE, { isError: true }))).status, 'failed');
});

// What claude says of a subagent's task as it works.
function task(subtype: string, fields: Partial<StreamMessage>): StreamMessage {
  return { type: 'system', subtype, ...fields };
}

test("claude's task events tell an agent call its task, type, tokens, model and end", () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  const started = only(steps.read(task('task_started', { task_id: 'task-1', tool_use_id: 'agent-1', subagent_type: 'general-purpose', is_backgrounded: false })));
  assert.equal(started.agent?.taskId, 'task-1');
  assert.equal(started.agent?.type, 'general-purpose');
  assert.equal(started.agent?.state, 'working');

  const [model] = steps.read({ ...assistant([call('bash-2', 'Bash', { command: 'echo hi' })], 'agent-1'), message: { content: [call('bash-2', 'Bash', { command: 'echo hi' })], model: 'claude-opus-5-5' } });
  assert.equal((model as ToolStep).agent?.model, 'Opus 5.5');

  const going = only(steps.read(task('task_progress', { task_id: 'task-1', tool_use_id: 'agent-1', description: 'Running echo hi', usage: { total_tokens: 24000, tool_uses: 1 } })));
  assert.equal(going.agent?.tokens, 24000);
  assert.equal(going.agent?.toolUses, 1);
  assert.equal(going.agent?.activity, 'Running echo hi');

  // task_updated names the task alone.
  const ended = only(steps.read(task('task_updated', { task_id: 'task-1', patch: { status: 'completed', end_time: 1234 } })));
  assert.equal(ended.agent?.state, 'finished');
  assert.equal(ended.agent?.endedAt, 1234);
  assert.equal(ended.agent?.activity, undefined);

  const done = only(steps.read(result('agent-1', 'Done.', { details: { totalTokens: 26000, totalToolUseCount: 2 } })));
  assert.equal(done.agent?.tokens, 26000);
  assert.equal(done.agent?.toolUses, 2);
  assert.equal(done.agent?.endedAt, 1234);
});

test('a subagent in the background works on after its call returns', () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([call('agent-6', 'Agent', { description: 'Look around', prompt: 'Look around.', run_in_background: true })]));
  steps.read(task('task_started', { task_id: 'task-6', tool_use_id: 'agent-6', is_backgrounded: true }));
  const launched = only(steps.read(result('agent-6', 'Launched in the background.')));
  assert.equal(launched.agent?.background, true);
  assert.equal(launched.agent?.state, 'working');
  assert.equal(launched.agent?.endedAt, undefined);
  const notified = only(steps.read(task('task_notification', { task_id: 'task-6', tool_use_id: 'agent-6', status: 'failed', usage: { total_tokens: 900 } })));
  assert.equal(notified.agent?.state, 'failed');
  assert.equal(notified.agent?.tokens, 900);
  assert.equal(typeof notified.agent?.endedAt, 'number');
});

// A subagent Claude starts in the background, with the ID id, whose call has returned.
function launchInBackground(steps: ClaudeSteps, id: string) {
  steps.read(assistant([call(id, 'Agent', { description: 'Look around', prompt: 'Look around.', run_in_background: true })]));
  steps.read(task('task_started', { task_id: `task-${id}`, tool_use_id: id, is_backgrounded: true }));
  steps.read(result(id, 'Launched in the background.'));
}

test('a subagent in the background is followed after its answer, until claude says it ended', () => {
  const told: ToolStep[] = [];
  const steps = new ClaudeSteps((call) => told.push(call));
  launchInBackground(steps, 'agent-7');
  assert.equal(only(steps.take('Done.')).agent?.state, 'working');
  assert.deepEqual(
    steps.inBackground().map((each) => each.id),
    ['agent-7'],
  );

  // What claude says of it then goes to onBackground, not with the next turn's steps,
  // even when it names the task alone.
  assert.deepEqual(steps.read(task('task_progress', { task_id: 'task-agent-7', description: 'Reading a.txt', usage: { total_tokens: 1200, tool_uses: 1 } })), []);
  const going = told.at(-1);
  assert.equal(going?.id, 'agent-7');
  assert.equal(going?.agent?.state, 'working');
  assert.equal(going?.agent?.activity, 'Reading a.txt');
  assert.equal(going?.agent?.tokens, 1200);
  // Its own steps stay out, as while its turn was under way.
  assert.deepEqual(steps.read(assistant([call('read-6', 'Read', { file_path: 'a.txt' })], 'agent-7')), []);

  assert.deepEqual(steps.read(task('task_notification', { task_id: 'task-agent-7', status: 'completed', usage: { total_tokens: 2400 } })), []);
  const ended = told.at(-1);
  assert.equal(ended?.agent?.state, 'finished');
  assert.equal(ended?.agent?.activity, undefined);
  assert.equal(ended?.agent?.tokens, 2400);
  assert.equal(typeof ended?.agent?.endedAt, 'number');
  assert.deepEqual(steps.inBackground(), []);

  // Once it has ended, it's forgotten.
  steps.read(task('task_progress', { task_id: 'task-agent-7', description: 'Late' }));
  assert.equal(told.length, 2);
});

test("a subagent that ended with its answer, or worked in the foreground, isn't followed after it", () => {
  const told: ToolStep[] = [];
  const steps = new ClaudeSteps((call) => told.push(call));
  launchInBackground(steps, 'agent-8');
  steps.read(task('task_notification', { task_id: 'task-agent-8', status: 'failed' }));
  steps.read(assistant([AGENT]));
  steps.read(taskStarted('agent-1', false));
  steps.read(result('agent-1', 'Done.'));
  steps.take('Done.');
  assert.deepEqual(steps.inBackground(), []);
  steps.end();
  assert.deepEqual(told, []);
});

test('claude has a subagent in the background from its answer until it says the subagent ended, past saying it was done', () => {
  const steps = new ClaudeSteps();
  assert.equal(steps.anyInBackground(), false);
  launchInBackground(steps, 'agent-10');
  // While the turn that started it is under way, the subagent is that turn's.
  assert.equal(steps.anyInBackground(), false);
  steps.take('Done.');
  assert.equal(steps.anyInBackground(), true);
  // Done, as task_updated says, but claude has still to say it ended, and tell Claude.
  steps.read(task('task_updated', { task_id: 'task-agent-10', patch: { status: 'completed', end_time: 1234 } }));
  assert.deepEqual(steps.inBackground(), []);
  assert.equal(steps.anyInBackground(), true);
  steps.read(task('task_notification', { task_id: 'task-agent-10', status: 'completed' }));
  assert.equal(steps.anyInBackground(), false);
});

test('claude has no subagent in the background once it has ended', () => {
  const steps = new ClaudeSteps();
  launchInBackground(steps, 'agent-11');
  steps.take();
  steps.end();
  assert.equal(steps.anyInBackground(), false);
});

test('a subagent still at work in the background is stopped when claude ends', () => {
  const told: ToolStep[] = [];
  const steps = new ClaudeSteps((call) => told.push(call));
  launchInBackground(steps, 'agent-9');
  steps.take();
  steps.end();
  assert.equal(only(told).agent?.state, 'stopped');
  assert.equal(typeof told[0].agent?.endedAt, 'number');
  assert.deepEqual(steps.inBackground(), []);
});

test("stopping Claude stops a subagent in the foreground, and says so of the agent's call", () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(task('task_started', { task_id: 'task-1', tool_use_id: 'agent-1', is_backgrounded: false }));
  steps.stop();
  const stopped = only(steps.read(result('agent-1', STOP_NOTE, { isError: true })));
  assert.equal(stopped.status, 'stopped');
  assert.equal(stopped.agent?.state, 'stopped');
  assert.equal(typeof stopped.agent?.endedAt, 'number');
});
