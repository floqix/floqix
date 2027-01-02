// Tests for how the steps Claude takes are read from claude's output (ClaudeSteps in
// claudeSteps.main.ts), for a subagent's steps above all. The messages are written as
// claude prints them in stream-json. npm test runs them.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { test } from 'node:test';
import type { Step, ToolStep } from '../../../../../../lib/bridge.ts';
import { StepKinds } from '../../../../../../lib/stepKinds.ts';
import type { ContentBlock } from '../../../../../../lib/claude-client/interfaces/ContentBlock.main.ts';
import type { StreamMessage } from '../../../../../../lib/claude-client/interfaces/StreamMessage.main.ts';
import type { TextBlock } from '../../../../../../lib/claude-client/interfaces/TextBlock.main.ts';
import type { ToolUseBlock } from '../../../../../../lib/claude-client/interfaces/ToolUseBlock.main.ts';
import { ClaudeSteps } from './claudeSteps.main.ts';
import type { ToolUseResult } from '../../../../../../lib/claude-client/interfaces/ToolUseResult.main.ts';
import type { ToolInput } from '../../../../../../lib/interfaces/ToolInput.ts';

// A message of Claude's with these blocks, from the subagent started by the call with
// the ID parent when there is one. Each has an ID of its own, as claude gives each.
function assistant(content: ContentBlock[], parent?: string): StreamMessage {
  return { type: 'assistant', uuid: crypto.randomUUID(), parent_tool_use_id: parent, message: { content } };
}

// A tool call, as a block of one of Claude's messages.
function call(id: string, name: string, input: ToolInput): ToolUseBlock {
  return { type: 'tool_use', id, name, input };
}

// What came of the call with this ID, as claude reports it.
function result(
  id: string,
  content: unknown,
  { parent, isError = false, details }: { parent?: string; isError?: boolean; details?: ToolUseResult } = {},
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

// What the first of steps keeps of its subagent, when it's an agent call: for the times
// in it, which change from run to run.
function agentOf(steps: Step[]) {
  const [step] = steps;
  return step && StepKinds.isTool(step) ? step.agent : undefined;
}

const AGENT = call('agent-1', 'Agent', { description: 'Say hello', prompt: 'Run echo hello, then report what it printed.', run_in_background: false });

// The step of AGENT's call as it starts, but for what it keeps of its subagent (agent).
const AGENT_CALL = {
  id: 'agent-1',
  type: 'tool',
  tool: 'Agent',
  kind: 'agent',
  status: 'running',
  input: { description: 'Say hello', prompt: 'Run echo hello, then report what it printed.' },
};

// The command AGENT's subagent runs, and the step of its call as it starts.
const ECHO = call('bash-1', 'Bash', { command: 'echo hello', description: 'Print hello' });
const ECHO_CALL = {
  id: 'bash-1',
  type: 'tool',
  tool: 'Bash',
  kind: 'command',
  status: 'running',
  input: { command: 'echo hello', description: 'Print hello' },
  parent: 'agent-1',
};

// ClaudeSteps that have read AGENT's call, and its subagent starting in the foreground
// with the prompt it was given.
function subagentStarted() {
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(taskStarted('agent-1', false));
  steps.read(prompt('Run echo hello, then report what it printed.', 'agent-1'));
  return steps;
}

test('an agent call keeps its description and prompt', () => {
  // Given
  const steps = new ClaudeSteps();

  // When
  const read = steps.read(assistant([AGENT]));

  // Then
  const expected = [{ ...AGENT_CALL, agent: { startedAt: agentOf(read)?.startedAt, background: false } }];
  assert.deepEqual(read, expected);
});

test('an agent call keeps when it started', () => {
  // Given
  const steps = new ClaudeSteps();

  // When
  const read = steps.read(assistant([AGENT]));

  // Then
  assert.equal(typeof agentOf(read)?.startedAt, 'number');
});

test("a subagent's prompt isn't one of its steps, as its agent call has it", () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(taskStarted('agent-1', false));

  // When
  const read = steps.read(prompt('Run echo hello, then report what it printed.', 'agent-1'));

  // Then
  assert.deepEqual(read, []);
});

test("a subagent's steps come under its agent call", () => {
  // Given
  const steps = subagentStarted();

  // When
  const read = steps.read(assistant([ECHO], 'agent-1'));

  // Then
  assert.deepEqual(read, [ECHO_CALL]);
});

test("what came of a subagent's step comes under its agent call too", () => {
  // Given
  const steps = subagentStarted();
  steps.read(assistant([ECHO], 'agent-1'));

  // When
  const read = steps.read(result('bash-1', 'hello', { parent: 'agent-1' }));

  // Then
  const expected = [{ ...ECHO_CALL, status: 'done', output: 'hello', outputCut: false, exitCode: undefined }];
  assert.deepEqual(read, expected);
});

test("an agent call's result is what its subagent answered", () => {
  // Given
  const steps = subagentStarted();
  steps.read(assistant([ECHO], 'agent-1'));
  steps.read(result('bash-1', 'hello', { parent: 'agent-1' }));

  // When
  const read = steps.read(result('agent-1', [{ type: 'text', text: 'It printed hello.' }]));

  // Then
  const agent = agentOf(read);
  const expected = [
    {
      ...AGENT_CALL,
      status: 'done',
      result: 'It printed hello.',
      agent: { startedAt: agent?.startedAt, background: false, type: undefined, state: 'finished', endedAt: agent?.endedAt },
    },
  ];
  assert.deepEqual(read, expected);
});

test("an agent call is taken with its subagent's steps after it", () => {
  // Given
  const steps = subagentStarted();
  steps.read(assistant([ECHO], 'agent-1'));
  steps.read(result('bash-1', 'hello', { parent: 'agent-1' }));
  steps.read(result('agent-1', [{ type: 'text', text: 'It printed hello.' }]));

  // When
  const taken = steps.take('Done.');

  // Then
  assert.deepEqual(
    taken.map((step) => step.id),
    ['agent-1', 'bash-1'],
  );
});

test("a subagent's text is one of its steps, and isn't taken for the reply", () => {
  // Given
  const steps = new ClaudeSteps();
  const text: TextBlock = { type: 'text', text: 'Done.' };
  steps.read(assistant([AGENT]));
  steps.read(assistant([text], 'agent-1'));
  steps.read(result('agent-1', 'Done.'));

  // When
  const taken = steps.take('Done.');

  // Then
  assert.deepEqual(
    taken.map((step) => [step.type, step.parent]),
    [
      ['tool', undefined],
      ['text', 'agent-1'],
    ],
  );
});

test('a subagent Claude asks to run in the background keeps its steps to itself', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([call('agent-2', 'Agent', { description: 'Look around', prompt: 'Look around.', run_in_background: true })]));

  // When
  const read = steps.read(assistant([call('read-1', 'Read', { file_path: 'a.txt' })], 'agent-2'));

  // Then
  assert.deepEqual(read, []);
});

test('a subagent claude says runs in the background keeps its steps to itself', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([call('agent-3', 'Agent', { description: 'Look around', prompt: 'Look around.' })]));
  steps.read(taskStarted('agent-3', true));

  // When
  const read = steps.read(assistant([call('read-2', 'Read', { file_path: 'a.txt' })], 'agent-3'));

  // Then
  assert.deepEqual(read, []);
});

test('steps that come once the agent call is over stay out', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(result('agent-1', 'Launched in the background.'));

  // When
  const read = steps.read(assistant([call('read-3', 'Read', { file_path: 'a.txt' })], 'agent-1'));

  // Then
  assert.deepEqual(read, []);
});

test("steps of a call the app doesn't know stay out", () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(result('agent-1', 'Launched in the background.'));

  // When
  const read = steps.read(assistant([call('read-4', 'Read', { file_path: 'a.txt' })], 'unknown-call'));

  // Then
  assert.deepEqual(read, []);
});

// An agent that AGENT's subagent starts.
const NESTED = call('agent-4', 'Agent', { description: 'Dig deeper', prompt: 'Dig deeper.' });

test('an agent that a subagent starts shows as its step', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));

  // When
  const read = steps.read(assistant([NESTED], 'agent-1'));

  // Then
  const expected = [
    {
      id: 'agent-4',
      type: 'tool',
      tool: 'Agent',
      kind: 'agent',
      status: 'running',
      input: { description: 'Dig deeper', prompt: 'Dig deeper.' },
      parent: 'agent-1',
      agent: { startedAt: agentOf(read)?.startedAt, background: false },
    },
  ];
  assert.deepEqual(read, expected);
});

test('an agent that a subagent starts has no steps of its own', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(assistant([NESTED], 'agent-1'));

  // When
  const read = steps.read(assistant([call('read-5', 'Read', { file_path: 'a.txt' })], 'agent-4'));

  // Then
  assert.deepEqual(read, []);
});

test('a long prompt is truncated, and says so', () => {
  // Given
  const steps = new ClaudeSteps();
  const long = 'x'.repeat(9000);

  // When
  const read = steps.read(assistant([call('agent-5', 'Task', { description: 'Long', prompt: long })]));

  // Then
  const expected = [
    {
      id: 'agent-5',
      type: 'tool',
      tool: 'Task',
      kind: 'agent',
      status: 'running',
      input: { description: 'Long', prompt: long.slice(0, 8 * 1024), promptCut: true },
      agent: { startedAt: agentOf(read)?.startedAt, background: false },
    },
  ];
  assert.deepEqual(read, expected);
});

test("a subagent's edit shows the change it asked for, as its result comes without one", () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(assistant([call('edit-1', 'Edit', { file_path: 'C:\\work\\notes.txt', old_string: 'one\ntwo', new_string: 'one\n2\nthree' })], 'agent-1'));

  // When
  const read = steps.read(result('edit-1', 'The file was updated.', { parent: 'agent-1' }));

  // Then
  const expected = [
    {
      id: 'edit-1',
      type: 'tool',
      tool: 'Edit',
      kind: 'write',
      status: 'done',
      input: { file_path: 'C:\\work\\notes.txt' },
      parent: 'agent-1',
      file: { path: 'C:\\work\\notes.txt', added: false, additions: 3, deletions: 2, patch: '-one\n-two\n+one\n+2\n+three', patchCut: false },
    },
  ];
  assert.deepEqual(read, expected);
});

test("an edit's result keeps its own hunks when claude reports them", () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([call('edit-2', 'Edit', { file_path: 'notes.txt', old_string: 'two', new_string: '2' })]));
  const details = { filePath: 'notes.txt', structuredPatch: [{ oldStart: 2, oldLines: 1, newStart: 2, newLines: 1, lines: ['-two', '+2'] }] };

  // When
  const read = steps.read(result('edit-2', 'The file was updated.', { details }));

  // Then
  const expected = [
    {
      id: 'edit-2',
      type: 'tool',
      tool: 'Edit',
      kind: 'write',
      status: 'done',
      input: { file_path: 'notes.txt' },
      file: { path: 'notes.txt', added: false, additions: 1, deletions: 1, patch: '@@ -2,1 +2,1 @@\n-two\n+2', patchCut: false },
    },
  ];
  assert.deepEqual(read, expected);
});

// Claude starting a command, and claude failing it as it does once you stop Claude while
// the command runs, with its note for Claude.
const COMMAND = call('command-1', 'Bash', { command: 'sleep 20', description: 'Wait 20 seconds' });
const STOP_NOTE = "The user doesn't want to proceed with this tool use. The tool use was rejected.";

// The step of COMMAND's call as it starts.
const COMMAND_CALL = {
  id: 'command-1',
  type: 'tool',
  tool: 'Bash',
  kind: 'command',
  status: 'running',
  input: { command: 'sleep 20', description: 'Wait 20 seconds' },
};

test('a call that claude fails once you stop Claude is stopped, without its note', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([COMMAND]));
  steps.stop();

  // When
  const read = steps.read(result('command-1', STOP_NOTE, { isError: true }));

  // Then
  const expected = [{ ...COMMAND_CALL, status: 'stopped' }];
  assert.deepEqual(read, expected);
});

test('a call that claude fails once you stop Claude is taken stopped', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([COMMAND]));
  steps.stop();
  steps.read(result('command-1', STOP_NOTE, { isError: true }));

  // When
  const taken = steps.take();

  // Then
  const expected = [{ ...COMMAND_CALL, status: 'stopped' }];
  assert.deepEqual(taken, expected);
});

test('a call that fails without a stop has failed', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([COMMAND]));

  // When
  const read = steps.read(result('command-1', STOP_NOTE, { isError: true }));

  // Then
  const expected = [{ ...COMMAND_CALL, status: 'failed', output: STOP_NOTE, outputCut: false, exitCode: undefined }];
  assert.deepEqual(read, expected);
});

test("a call still running when you stop Claude, such as a subagent's, is stopped once the steps are taken", () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(assistant([call('read-1', 'Read', { file_path: 'notes.txt' })], 'agent-1'));
  steps.stop();

  // When
  const taken = steps.take();

  // Then
  const statuses = taken.map((step) => ('status' in step ? step.status : undefined));
  assert.deepEqual(statuses, ['stopped', 'stopped']);
});

test('without a stop, a call taken with no result is still running', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([COMMAND]));

  // When
  const taken = steps.take();

  // Then
  const expected = [{ ...COMMAND_CALL, status: 'running' }];
  assert.deepEqual(taken, expected);
});

test('taking the steps ends the stop, so the next answer is followed as usual', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.stop();
  steps.take();
  steps.read(assistant([COMMAND]));

  // When
  const read = steps.read(result('command-1', STOP_NOTE, { isError: true }));

  // Then
  const expected = [{ ...COMMAND_CALL, status: 'failed', output: STOP_NOTE, outputCut: false, exitCode: undefined }];
  assert.deepEqual(read, expected);
});

// What claude says of a subagent's task as it works.
function task(subtype: string, fields: Partial<StreamMessage>): StreamMessage {
  return { type: 'system', subtype, ...fields };
}

// What claude says of AGENT's subagent, in order: its task starting, a message the model
// it works with writes, what it's doing, and how it ended.
const TASK_STARTED = task('task_started', { task_id: 'task-1', tool_use_id: 'agent-1', subagent_type: 'general-purpose', is_backgrounded: false });
const FROM_OPUS = {
  ...assistant([call('bash-2', 'Bash', { command: 'echo hi' })], 'agent-1'),
  message: { content: [call('bash-2', 'Bash', { command: 'echo hi' })], model: 'claude-opus-5-5' },
};
const TASK_PROGRESS = task('task_progress', { task_id: 'task-1', tool_use_id: 'agent-1', description: 'Running echo hi', usage: { total_tokens: 24000, tool_uses: 1 } });
// task_updated names the task alone.
const TASK_UPDATED = task('task_updated', { task_id: 'task-1', patch: { status: 'completed', end_time: 1234 } });

test("claude's task_started tells an agent call its task and type, and that its subagent works", () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));

  // When
  const read = steps.read(TASK_STARTED);

  // Then
  const expected = [
    {
      ...AGENT_CALL,
      agent: { startedAt: agentOf(read)?.startedAt, background: false, taskId: 'task-1', type: 'general-purpose', state: 'working' },
    },
  ];
  assert.deepEqual(read, expected);
});

test("an agent call knows the model its subagent works with from the subagent's messages", () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(TASK_STARTED);

  // When
  const read = steps.read(FROM_OPUS);

  // Then
  assert.equal(agentOf(read)?.model, 'Opus 5.5');
});

test("claude's task_progress tells an agent call its tokens and tool calls, and what its subagent is doing", () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(TASK_STARTED);
  steps.read(FROM_OPUS);

  // When
  const read = steps.read(TASK_PROGRESS);

  // Then
  const expected = [
    {
      ...AGENT_CALL,
      agent: {
        startedAt: agentOf(read)?.startedAt,
        background: false,
        taskId: 'task-1',
        type: 'general-purpose',
        state: 'working',
        model: 'Opus 5.5',
        tokens: 24000,
        toolUses: 1,
        activity: 'Running echo hi',
      },
    },
  ];
  assert.deepEqual(read, expected);
});

test("claude's task_updated tells an agent call its subagent's end", () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(TASK_STARTED);
  steps.read(FROM_OPUS);
  steps.read(TASK_PROGRESS);

  // When
  const read = steps.read(TASK_UPDATED);

  // Then
  const expected = [
    {
      ...AGENT_CALL,
      agent: {
        startedAt: agentOf(read)?.startedAt,
        background: false,
        taskId: 'task-1',
        type: 'general-purpose',
        state: 'finished',
        model: 'Opus 5.5',
        tokens: 24000,
        toolUses: 1,
        endedAt: 1234,
      },
    },
  ];
  assert.deepEqual(read, expected);
});

test("an agent call's result tells it its subagent's tokens and tool calls in all, and keeps its end", () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(TASK_STARTED);
  steps.read(FROM_OPUS);
  steps.read(TASK_PROGRESS);
  steps.read(TASK_UPDATED);

  // When
  const read = steps.read(result('agent-1', 'Done.', { details: { totalTokens: 26000, totalToolUseCount: 2 } }));

  // Then
  const expected = [
    {
      ...AGENT_CALL,
      status: 'done',
      result: 'Done.',
      agent: {
        startedAt: agentOf(read)?.startedAt,
        background: false,
        taskId: 'task-1',
        type: 'general-purpose',
        state: 'finished',
        model: 'Opus 5.5',
        tokens: 26000,
        toolUses: 2,
        endedAt: 1234,
      },
    },
  ];
  assert.deepEqual(read, expected);
});

// The step of a call that started a subagent in the background to look around, once the
// call has returned, but for what it keeps of its subagent (agent).
function launchedCall(id: string) {
  return {
    id,
    type: 'tool',
    tool: 'Agent',
    kind: 'agent',
    status: 'done',
    input: { description: 'Look around', prompt: 'Look around.' },
    result: 'Launched in the background.',
  };
}

// ClaudeSteps that have read Claude starting a subagent in the background, agent-6, and
// claude saying it started.
function agentSixStarted() {
  const steps = new ClaudeSteps();
  steps.read(assistant([call('agent-6', 'Agent', { description: 'Look around', prompt: 'Look around.', run_in_background: true })]));
  steps.read(task('task_started', { task_id: 'task-6', tool_use_id: 'agent-6', is_backgrounded: true }));
  return steps;
}

test('a subagent in the background works on after its call returns', () => {
  // Given
  const steps = agentSixStarted();

  // When
  const read = steps.read(result('agent-6', 'Launched in the background.'));

  // Then
  const expected = [
    {
      ...launchedCall('agent-6'),
      agent: { startedAt: agentOf(read)?.startedAt, background: true, taskId: 'task-6', type: undefined, state: 'working' },
    },
  ];
  assert.deepEqual(read, expected);
});

test('a subagent in the background ends as claude says, after its call returned', () => {
  // Given
  const steps = agentSixStarted();
  steps.read(result('agent-6', 'Launched in the background.'));

  // When
  const read = steps.read(task('task_notification', { task_id: 'task-6', tool_use_id: 'agent-6', status: 'failed', usage: { total_tokens: 900 } }));

  // Then
  const agent = agentOf(read);
  const expected = [
    {
      ...launchedCall('agent-6'),
      agent: { startedAt: agent?.startedAt, background: true, taskId: 'task-6', type: undefined, state: 'failed', endedAt: agent?.endedAt, tokens: 900 },
    },
  ];
  assert.deepEqual(read, expected);
});

test('a subagent in the background that ended after its call returned keeps when it ended', () => {
  // Given
  const steps = agentSixStarted();
  steps.read(result('agent-6', 'Launched in the background.'));

  // When
  const read = steps.read(task('task_notification', { task_id: 'task-6', tool_use_id: 'agent-6', status: 'failed', usage: { total_tokens: 900 } }));

  // Then
  assert.equal(typeof agentOf(read)?.endedAt, 'number');
});

// A subagent Claude starts in the background, with the ID id, whose call has returned.
function launchInBackground(steps: ClaudeSteps, id: string) {
  steps.read(assistant([call(id, 'Agent', { description: 'Look around', prompt: 'Look around.', run_in_background: true })]));
  steps.read(task('task_started', { task_id: `task-${id}`, tool_use_id: id, is_backgrounded: true }));
  steps.read(result(id, 'Launched in the background.'));
}

// ClaudeSteps that have taken the answer that started the subagent agent-7 in the
// background, and what they've told onBackground since (told).
function agentSevenTaken() {
  const told: ToolStep[] = [];
  const steps = new ClaudeSteps((call) => told.push(call));
  launchInBackground(steps, 'agent-7');
  steps.take('Done.');
  return { steps, told };
}

// What claude says of agent-7 as it works, naming the task alone, one of its own steps,
// and what claude says as it ends.
const SEVEN_AT_WORK = task('task_progress', { task_id: 'task-agent-7', description: 'Reading a.txt', usage: { total_tokens: 1200, tool_uses: 1 } });
const SEVEN_STEP = assistant([call('read-6', 'Read', { file_path: 'a.txt' })], 'agent-7');
const SEVEN_ENDED = task('task_notification', { task_id: 'task-agent-7', status: 'completed', usage: { total_tokens: 2400 } });

test('a subagent in the background is taken with its answer, still at work', () => {
  // Given
  const steps = new ClaudeSteps();
  launchInBackground(steps, 'agent-7');

  // When
  const taken = steps.take('Done.');

  // Then
  const expected = [
    {
      ...launchedCall('agent-7'),
      agent: { startedAt: agentOf(taken)?.startedAt, background: true, taskId: 'task-agent-7', type: undefined, state: 'working' },
    },
  ];
  assert.deepEqual(taken, expected);
});

test('a subagent in the background is followed after its answer', () => {
  // Given
  const steps = new ClaudeSteps();
  launchInBackground(steps, 'agent-7');

  // When
  steps.take('Done.');

  // Then
  assert.deepEqual(
    steps.inBackground().map((each) => each.id),
    ['agent-7'],
  );
});

test("what claude says of a subagent in the background after its answer doesn't come with the next turn's steps", () => {
  // Given
  const { steps } = agentSevenTaken();

  // When
  // What claude says of it then goes to onBackground, not with the next turn's steps,
  // even when it names the task alone.
  const read = steps.read(SEVEN_AT_WORK);

  // Then
  assert.deepEqual(read, []);
});

test('what claude says of a subagent in the background after its answer goes to onBackground', () => {
  // Given
  const { steps, told } = agentSevenTaken();

  // When
  // What claude says of it then goes to onBackground, not with the next turn's steps,
  // even when it names the task alone.
  steps.read(SEVEN_AT_WORK);

  // Then
  const going = told.at(-1);
  const expected = {
    ...launchedCall('agent-7'),
    agent: {
      startedAt: going?.agent?.startedAt,
      background: true,
      taskId: 'task-agent-7',
      type: undefined,
      state: 'working',
      activity: 'Reading a.txt',
      tokens: 1200,
      toolUses: 1,
    },
  };
  assert.deepEqual(going, expected);
});

test('a subagent in the background keeps its steps to itself after its answer', () => {
  // Given
  const { steps } = agentSevenTaken();
  steps.read(SEVEN_AT_WORK);

  // When
  // Its own steps stay out, as while its turn was under way.
  const read = steps.read(SEVEN_STEP);

  // Then
  assert.deepEqual(read, []);
});

test("what claude says as a subagent in the background ends doesn't come with the next turn's steps", () => {
  // Given
  const { steps } = agentSevenTaken();
  steps.read(SEVEN_AT_WORK);
  steps.read(SEVEN_STEP);

  // When
  const read = steps.read(SEVEN_ENDED);

  // Then
  assert.deepEqual(read, []);
});

test('a subagent in the background ends as claude says, in what goes to onBackground', () => {
  // Given
  const { steps, told } = agentSevenTaken();
  steps.read(SEVEN_AT_WORK);
  steps.read(SEVEN_STEP);

  // When
  steps.read(SEVEN_ENDED);

  // Then
  const ended = told.at(-1);
  const expected = {
    ...launchedCall('agent-7'),
    agent: {
      startedAt: ended?.agent?.startedAt,
      background: true,
      taskId: 'task-agent-7',
      type: undefined,
      state: 'finished',
      tokens: 2400,
      toolUses: 1,
      endedAt: ended?.agent?.endedAt,
    },
  };
  assert.deepEqual(ended, expected);
});

test('a subagent in the background says when it ended, in what goes to onBackground', () => {
  // Given
  const { steps, told } = agentSevenTaken();
  steps.read(SEVEN_AT_WORK);
  steps.read(SEVEN_STEP);

  // When
  steps.read(SEVEN_ENDED);

  // Then
  assert.equal(typeof told.at(-1)?.agent?.endedAt, 'number');
});

test('a subagent in the background is followed until claude says it ended', () => {
  // Given
  const { steps } = agentSevenTaken();
  steps.read(SEVEN_AT_WORK);
  steps.read(SEVEN_STEP);

  // When
  steps.read(SEVEN_ENDED);

  // Then
  assert.deepEqual(steps.inBackground(), []);
});

test('a subagent in the background is forgotten once it has ended', () => {
  // Given
  const { steps, told } = agentSevenTaken();
  steps.read(SEVEN_AT_WORK);
  steps.read(SEVEN_STEP);
  steps.read(SEVEN_ENDED);

  // When
  steps.read(task('task_progress', { task_id: 'task-agent-7', description: 'Late' }));

  // Then
  assert.equal(told.length, 2);
});

// ClaudeSteps that have read an answer with a subagent that ended with it, in the
// background, and one that worked in the foreground, and what they tell onBackground
// (told).
function subagentsEnded() {
  const told: ToolStep[] = [];
  const steps = new ClaudeSteps((call) => told.push(call));
  launchInBackground(steps, 'agent-8');
  steps.read(task('task_notification', { task_id: 'task-agent-8', status: 'failed' }));
  steps.read(assistant([AGENT]));
  steps.read(taskStarted('agent-1', false));
  steps.read(result('agent-1', 'Done.'));
  return { steps, told };
}

test("a subagent that ended with its answer, or worked in the foreground, isn't followed after it", () => {
  // Given
  const { steps } = subagentsEnded();

  // When
  steps.take('Done.');

  // Then
  assert.deepEqual(steps.inBackground(), []);
});

test("a subagent that ended with its answer, or worked in the foreground, isn't stopped as claude ends", () => {
  // Given
  const { steps, told } = subagentsEnded();
  steps.take('Done.');

  // When
  steps.end();

  // Then
  assert.deepEqual(told, []);
});

test('claude has no subagent in the background to begin with', () => {
  // Given
  const steps = new ClaudeSteps();

  // When
  const any = steps.anyInBackground();

  // Then
  assert.equal(any, false);
});

test('claude has no subagent in the background while the turn that started it is under way', () => {
  // Given
  const steps = new ClaudeSteps();

  // When
  launchInBackground(steps, 'agent-10');

  // Then
  // While the turn that started it is under way, the subagent is that turn's.
  assert.equal(steps.anyInBackground(), false);
});

test('claude has a subagent in the background from its answer', () => {
  // Given
  const steps = new ClaudeSteps();
  launchInBackground(steps, 'agent-10');

  // When
  steps.take('Done.');

  // Then
  assert.equal(steps.anyInBackground(), true);
});

test("a subagent in the background that claude says is done isn't at work", () => {
  // Given
  const steps = new ClaudeSteps();
  launchInBackground(steps, 'agent-10');
  steps.take('Done.');

  // When
  // Done, as task_updated says, but claude has still to say it ended, and tell Claude.
  steps.read(task('task_updated', { task_id: 'task-agent-10', patch: { status: 'completed', end_time: 1234 } }));

  // Then
  assert.deepEqual(steps.inBackground(), []);
});

test('claude has a subagent in the background past saying it was done, until it says it ended', () => {
  // Given
  const steps = new ClaudeSteps();
  launchInBackground(steps, 'agent-10');
  steps.take('Done.');

  // When
  // Done, as task_updated says, but claude has still to say it ended, and tell Claude.
  steps.read(task('task_updated', { task_id: 'task-agent-10', patch: { status: 'completed', end_time: 1234 } }));

  // Then
  assert.equal(steps.anyInBackground(), true);
});

test('claude has no subagent in the background once it says the subagent ended', () => {
  // Given
  const steps = new ClaudeSteps();
  launchInBackground(steps, 'agent-10');
  steps.take('Done.');
  steps.read(task('task_updated', { task_id: 'task-agent-10', patch: { status: 'completed', end_time: 1234 } }));

  // When
  steps.read(task('task_notification', { task_id: 'task-agent-10', status: 'completed' }));

  // Then
  assert.equal(steps.anyInBackground(), false);
});

test('claude has no subagent in the background once it has ended', () => {
  // Given
  const steps = new ClaudeSteps();
  launchInBackground(steps, 'agent-11');
  steps.take();

  // When
  steps.end();

  // Then
  assert.equal(steps.anyInBackground(), false);
});

// ClaudeSteps that have taken the answer that started the subagent agent-9 in the
// background, and what they tell onBackground (told).
function agentNineTaken() {
  const told: ToolStep[] = [];
  const steps = new ClaudeSteps((call) => told.push(call));
  launchInBackground(steps, 'agent-9');
  steps.take();
  return { steps, told };
}

test('a subagent still at work in the background is stopped when claude ends', () => {
  // Given
  const { steps, told } = agentNineTaken();

  // When
  steps.end();

  // Then
  const stopped = told[0];
  const expected = [
    {
      ...launchedCall('agent-9'),
      agent: { startedAt: stopped?.agent?.startedAt, background: true, taskId: 'task-agent-9', type: undefined, state: 'stopped', endedAt: stopped?.agent?.endedAt },
    },
  ];
  assert.deepEqual(told, expected);
});

test('a subagent in the background stopped as claude ends says when it was stopped', () => {
  // Given
  const { steps, told } = agentNineTaken();

  // When
  steps.end();

  // Then
  assert.equal(typeof told[0]?.agent?.endedAt, 'number');
});

test('a subagent in the background stopped as claude ends is no longer followed', () => {
  // Given
  const { steps } = agentNineTaken();

  // When
  steps.end();

  // Then
  assert.deepEqual(steps.inBackground(), []);
});

// ClaudeSteps that have read AGENT's call and its subagent starting in the foreground,
// once you've stopped Claude.
function stoppedWithSubagent() {
  const steps = new ClaudeSteps();
  steps.read(assistant([AGENT]));
  steps.read(task('task_started', { task_id: 'task-1', tool_use_id: 'agent-1', is_backgrounded: false }));
  steps.stop();
  return steps;
}

test("stopping Claude stops a subagent in the foreground, and says so of the agent's call", () => {
  // Given
  const steps = stoppedWithSubagent();

  // When
  const read = steps.read(result('agent-1', STOP_NOTE, { isError: true }));

  // Then
  const agent = agentOf(read);
  const expected = [
    {
      ...AGENT_CALL,
      status: 'stopped',
      agent: { startedAt: agent?.startedAt, background: false, taskId: 'task-1', type: undefined, state: 'stopped', endedAt: agent?.endedAt },
    },
  ];
  assert.deepEqual(read, expected);
});

test('stopping Claude says when it stopped a subagent in the foreground', () => {
  // Given
  const steps = stoppedWithSubagent();

  // When
  const read = steps.read(result('agent-1', STOP_NOTE, { isError: true }));

  // Then
  assert.equal(typeof agentOf(read)?.endedAt, 'number');
});

// ---- Commands in the background ----------------------------------------------------------

// What claude says as a command's task starts, in the background or not, as claude
// 2.1.332 prints it.
function commandStarted(id: string, taskId: string, description: string, isBackgrounded: boolean): StreamMessage {
  return task('task_started', { task_id: taskId, tool_use_id: id, description, task_type: 'local_bash', is_backgrounded: isBackgrounded });
}

// What claude says as a command's task ends: how (status), and a summary that gives its
// exit code, as claude words it.
function commandEnded(taskId: string, status: string, summary: string): StreamMessage {
  return task('task_notification', { task_id: taskId, status, summary });
}

// A command Claude starts in the background (run_in_background), with the ID id and the
// task taskId, whose call has returned at once.
function runInBackground(steps: ClaudeSteps, id: string, taskId: string, description = 'Start the dev server') {
  steps.read(assistant([call(id, 'Bash', { command: 'npm run dev', description, run_in_background: true })]));
  steps.read(commandStarted(id, taskId, description, true));
  return steps.read(
    result(id, `Command running in background with ID: ${taskId}. Output is being written to: /tmp/claude/tasks/${taskId}.output`, {
      details: { backgroundTaskId: taskId },
    }),
  );
}

// The step of the command runInBackground starts, once its call has returned, but for
// what it keeps of its task (background).
function backgroundCall(id: string, taskId: string, description = 'Start the dev server') {
  return {
    id,
    type: 'tool',
    tool: 'Bash',
    kind: 'command',
    status: 'done',
    input: { command: 'npm run dev', description },
    output: `Command running in background with ID: ${taskId}. Output is being written to: /tmp/claude/tasks/${taskId}.output`,
    outputCut: false,
    exitCode: undefined,
  };
}

// What the first of steps keeps of its command's task in the background, when it's a
// tool call: for the times in it, which change from run to run.
function backgroundOf(steps: Step[]) {
  const [step] = steps;
  return step && StepKinds.isTool(step) ? step.background : undefined;
}

// Claude running the tests in the background, and the step of its call as it starts,
// but for what it keeps of its task (background); then what claude says of the
// command's task, in order: that it started, that the call returned, and how it ended.
const TESTS = call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests', run_in_background: true });
const TESTS_CALL = { id: 'bash-1', type: 'tool', tool: 'Bash', kind: 'command', status: 'running', input: { command: 'npm test', description: 'Run the tests' } };
const TESTS_STARTED = commandStarted('bash-1', 'b2gojv064', 'Run the tests', true);
const TESTS_RETURNED = result('bash-1', 'Command running in background with ID: b2gojv064.', { details: { backgroundTaskId: 'b2gojv064' } });
const TESTS_ENDED = commandEnded('b2gojv064', 'completed', 'Background command "Run the tests" completed (exit code 0)');

test("a command's task in the background starts it running there", () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([TESTS]));

  // When
  const read = steps.read(TESTS_STARTED);

  // Then
  const expected = [{ ...TESTS_CALL, background: { startedAt: backgroundOf(read)?.startedAt, state: 'running', taskId: 'b2gojv064' } }];
  assert.deepEqual(read, expected);
});

test('a command in the background keeps when it started', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([TESTS]));

  // When
  const read = steps.read(TESTS_STARTED);

  // Then
  assert.equal(typeof backgroundOf(read)?.startedAt, 'number');
});

test('a command in the background runs on after its call returns', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([TESTS]));
  const started = steps.read(TESTS_STARTED);

  // When
  const read = steps.read(TESTS_RETURNED);

  // Then
  const expected = [
    {
      ...TESTS_CALL,
      status: 'done',
      output: 'Command running in background with ID: b2gojv064.',
      outputCut: false,
      exitCode: undefined,
      // It still started when its task did.
      background: { startedAt: backgroundOf(started)?.startedAt, state: 'running', taskId: 'b2gojv064' },
    },
  ];
  assert.deepEqual(read, expected);
});

test('a command in the background runs until claude says how it ended', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([TESTS]));
  steps.read(TESTS_STARTED);
  steps.read(TESTS_RETURNED);

  // When
  const read = steps.read(TESTS_ENDED);

  // Then
  const background = backgroundOf(read);
  const expected = [
    {
      ...TESTS_CALL,
      status: 'done',
      output: 'Command running in background with ID: b2gojv064.',
      outputCut: false,
      exitCode: undefined,
      background: { startedAt: background?.startedAt, state: 'finished', taskId: 'b2gojv064', exitCode: 0, endedAt: background?.endedAt },
    },
  ];
  assert.deepEqual(read, expected);
});

test('a command in the background keeps when it ended', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([TESTS]));
  steps.read(TESTS_STARTED);
  steps.read(TESTS_RETURNED);

  // When
  const read = steps.read(TESTS_ENDED);

  // Then
  assert.equal(typeof backgroundOf(read)?.endedAt, 'number');
});

test('a command in the background that fails with an exit code failed', () => {
  // Given
  const steps = new ClaudeSteps();
  runInBackground(steps, 'bash-2', 'b6ptizd7v', 'Run the tests');

  // When
  const read = steps.read(commandEnded('b6ptizd7v', 'failed', 'Background command "Run the tests" failed with exit code 3'));

  // Then
  const background = backgroundOf(read);
  const expected = [
    {
      ...backgroundCall('bash-2', 'b6ptizd7v', 'Run the tests'),
      background: { startedAt: background?.startedAt, state: 'failed', taskId: 'b6ptizd7v', exitCode: 3, endedAt: background?.endedAt },
    },
  ];
  assert.deepEqual(read, expected);
});

test('a command in the background that completes with another exit code than 0 failed', () => {
  // Given
  const steps = new ClaudeSteps();
  runInBackground(steps, 'bash-10', 'bcode', 'Run the tests');

  // When
  const read = steps.read(commandEnded('bcode', 'completed', 'Background command "Run the tests" completed (exit code 1)'));

  // Then
  const background = backgroundOf(read);
  const expected = [
    {
      ...backgroundCall('bash-10', 'bcode', 'Run the tests'),
      background: { startedAt: background?.startedAt, state: 'failed', taskId: 'bcode', exitCode: 1, endedAt: background?.endedAt },
    },
  ];
  assert.deepEqual(read, expected);
});

test('a command in the background that is killed was stopped', () => {
  // Given
  const steps = new ClaudeSteps();
  runInBackground(steps, 'bash-3', 'b9qq');

  // When
  const read = steps.read(task('task_updated', { task_id: 'b9qq', patch: { status: 'killed', end_time: 1234 } }));

  // Then
  const expected = [
    {
      ...backgroundCall('bash-3', 'b9qq'),
      background: { startedAt: backgroundOf(read)?.startedAt, state: 'stopped', taskId: 'b9qq', endedAt: 1234 },
    },
  ];
  assert.deepEqual(read, expected);
});

// Claude building the app in the foreground, the step of its call as it starts, and what
// claude says as the command's task starts, in the foreground.
const BUILD = call('bash-4', 'Bash', { command: 'npm run build', description: 'Build the app' });
const BUILD_CALL = { id: 'bash-4', type: 'tool', tool: 'Bash', kind: 'command', status: 'running', input: { command: 'npm run build', description: 'Build the app' } };
const BUILD_STARTED = commandStarted('bash-4', 'bsx1', 'Build the app', false);
// Past its timeout, or at Ctrl+B, claude moves it, naming the task alone.
const BUILD_MOVED = task('task_updated', { task_id: 'bsx1', patch: { is_backgrounded: true } });

test('a command in the foreground has no background', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([BUILD]));

  // When
  const read = steps.read(BUILD_STARTED);

  // Then
  assert.deepEqual(read, []);
});

test('a command in the foreground has a background once claude moves it there', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([BUILD]));
  steps.read(BUILD_STARTED);

  // When
  const read = steps.read(BUILD_MOVED);

  // Then
  const expected = [{ ...BUILD_CALL, background: { startedAt: backgroundOf(read)?.startedAt, state: 'running', taskId: 'bsx1' } }];
  assert.deepEqual(read, expected);
});

test('a command claude moved to the background runs on after its call returns', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([BUILD]));
  steps.read(BUILD_STARTED);
  steps.read(BUILD_MOVED);

  // When
  const read = steps.read(result('bash-4', 'Command was moved to the background (ID: bsx1).', { details: { backgroundTaskId: 'bsx1' } }));

  // Then
  const expected = [
    {
      ...BUILD_CALL,
      status: 'done',
      output: 'Command was moved to the background (ID: bsx1).',
      outputCut: false,
      exitCode: undefined,
      background: { startedAt: backgroundOf(read)?.startedAt, state: 'running', taskId: 'bsx1' },
    },
  ];
  assert.deepEqual(read, expected);
});

// Claude starting the dev server in the background, whose result says it went there.
const DEV_SERVER = call('bash-5', 'Bash', { command: 'npm run dev', description: 'Start the dev server', run_in_background: true });
const DEV_SERVER_RETURNED = result('bash-5', 'Command running in background with ID: bk2.', { details: { backgroundTaskId: 'bk2' } });

test('a command whose result says it went to the background gets its task even without task_started', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([DEV_SERVER]));

  // When
  const read = steps.read(DEV_SERVER_RETURNED);

  // Then
  const expected = [
    {
      id: 'bash-5',
      type: 'tool',
      tool: 'Bash',
      kind: 'command',
      status: 'done',
      input: { command: 'npm run dev', description: 'Start the dev server' },
      output: 'Command running in background with ID: bk2.',
      outputCut: false,
      exitCode: undefined,
      background: { startedAt: backgroundOf(read)?.startedAt, state: 'running', taskId: 'bk2' },
    },
  ];
  assert.deepEqual(read, expected);
});

test('a command whose result says it went to the background has its output read even without task_started', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([DEV_SERVER]));

  // When
  steps.read(DEV_SERVER_RETURNED);

  // Then
  assert.deepEqual(steps.commandsToRead(), ['bk2']);
});

// ClaudeSteps that have taken the answer that started the command bash-6, whose task is
// bdev, in the background, and what they've told onBackground since (told).
function devServerLeftRunning() {
  const told: ToolStep[] = [];
  const steps = new ClaudeSteps((each) => told.push(each));
  runInBackground(steps, 'bash-6', 'bdev');
  steps.take('Started.');
  return { steps, told };
}

// What claude says as bdev ends, with an exit code other than 0.
const DEV_SERVER_ENDED = commandEnded('bdev', 'completed', 'Background command "Start the dev server" completed (exit code 1)');

test('a command running in the background is taken with its answer, still running', () => {
  // Given
  const steps = new ClaudeSteps();
  runInBackground(steps, 'bash-6', 'bdev');

  // When
  const taken = steps.take('Started.');

  // Then
  const expected = [{ ...backgroundCall('bash-6', 'bdev'), background: { startedAt: backgroundOf(taken)?.startedAt, state: 'running', taskId: 'bdev' } }];
  assert.deepEqual(taken, expected);
});

test('a command running in the background is followed after its answer', () => {
  // Given
  const steps = new ClaudeSteps();
  runInBackground(steps, 'bash-6', 'bdev');

  // When
  steps.take('Started.');

  // Then
  assert.deepEqual(
    steps.inBackground().map((each) => each.id),
    ['bash-6'],
  );
});

test('claude has a command in the background from its answer', () => {
  // Given
  const steps = new ClaudeSteps();
  runInBackground(steps, 'bash-6', 'bdev');

  // When
  steps.take('Started.');

  // Then
  assert.equal(steps.anyInBackground(), true);
});

test("what claude says as a command in the background ends doesn't come with the next turn's steps", () => {
  // Given
  const { steps } = devServerLeftRunning();

  // When
  const read = steps.read(DEV_SERVER_ENDED);

  // Then
  assert.deepEqual(read, []);
});

test('a command in the background ends as claude says, in what goes to onBackground', () => {
  // Given
  const { steps, told } = devServerLeftRunning();

  // When
  steps.read(DEV_SERVER_ENDED);

  // Then
  assert.equal(told.at(-1)?.background?.state, 'failed');
});

test('a command in the background is followed until it ends', () => {
  // Given
  const { steps } = devServerLeftRunning();

  // When
  steps.read(DEV_SERVER_ENDED);

  // Then
  assert.deepEqual(steps.inBackground(), []);
});

test('claude has no command in the background once it has ended', () => {
  // Given
  const { steps } = devServerLeftRunning();

  // When
  steps.read(DEV_SERVER_ENDED);

  // Then
  assert.equal(steps.anyInBackground(), false);
});

test('a command in the background is forgotten once it has ended', () => {
  // Given
  const { steps, told } = devServerLeftRunning();
  steps.read(DEV_SERVER_ENDED);

  // When
  steps.read(task('task_updated', { task_id: 'bdev', patch: { status: 'running' } }));

  // Then
  assert.equal(told.length, 1);
});

// ClaudeSteps that have read Claude starting the command bash-7, whose task is bvite, in
// the background, and what they tell onBackground (told).
function viteStartedMidAnswer() {
  const told: ToolStep[] = [];
  const steps = new ClaudeSteps((each) => told.push(each));
  runInBackground(steps, 'bash-7', 'bvite');
  return { steps, told };
}

// What bvite printed first, as the app reads the end of it, and its last line.
const VITE_READY = '> vite\n\n  VITE v7.1.4  ready in 812 ms\n';
const VITE_READY_LINE = 'VITE v7.1.4  ready in 812 ms';

test('a command running in the background has its output read while its answer is under way', () => {
  // Given
  const steps = new ClaudeSteps();

  // When
  runInBackground(steps, 'bash-7', 'bvite');

  // Then
  assert.deepEqual(steps.commandsToRead(), ['bvite']);
});

test('the last line a command printed is kept on its step', () => {
  // Given
  const { steps } = viteStartedMidAnswer();

  // When
  const read = steps.output('bvite', VITE_READY);

  // Then
  const expected = [
    {
      ...backgroundCall('bash-7', 'bvite'),
      background: { startedAt: backgroundOf(read)?.startedAt, state: 'running', taskId: 'bvite', lastLine: VITE_READY_LINE },
    },
  ];
  assert.deepEqual(read, expected);
});

test('the same last line again changes nothing', () => {
  // Given
  const { steps } = viteStartedMidAnswer();
  steps.output('bvite', VITE_READY);

  // When
  const read = steps.output('bvite', '  VITE v7.1.4  ready in 812 ms\n');

  // Then
  assert.deepEqual(read, []);
});

test("the output of a task claude doesn't have is no one's", () => {
  // Given
  const { steps } = viteStartedMidAnswer();
  steps.output('bvite', VITE_READY);
  steps.output('bvite', '  VITE v7.1.4  ready in 812 ms\n');

  // When
  const read = steps.output('bother', 'hello\n');

  // Then
  assert.deepEqual(read, []);
});

test('a command running in the background still has its output read once its answer is taken', () => {
  // Given
  const { steps } = viteStartedMidAnswer();
  steps.output('bvite', VITE_READY);
  steps.output('bvite', '  VITE v7.1.4  ready in 812 ms\n');
  steps.output('bother', 'hello\n');

  // When
  steps.take('Started.');

  // Then
  assert.deepEqual(steps.commandsToRead(), ['bvite']);
});

test("the last line a command of an answer already taken printed doesn't come with the next turn's steps", () => {
  // Given
  const { steps } = viteStartedMidAnswer();
  steps.output('bvite', VITE_READY);
  steps.output('bvite', '  VITE v7.1.4  ready in 812 ms\n');
  steps.output('bother', 'hello\n');
  steps.take('Started.');

  // When
  const read = steps.output('bvite', '10:42:18 [vite] page reload src/App.tsx\n');

  // Then
  assert.deepEqual(read, []);
});

test('the last line a command of an answer already taken printed is kept on its step, in what goes to onBackground', () => {
  // Given
  const { steps, told } = viteStartedMidAnswer();
  steps.output('bvite', VITE_READY);
  steps.output('bvite', '  VITE v7.1.4  ready in 812 ms\n');
  steps.output('bother', 'hello\n');
  steps.take('Started.');

  // When
  steps.output('bvite', '10:42:18 [vite] page reload src/App.tsx\n');

  // Then
  assert.equal(told.at(-1)?.background?.lastLine, '10:42:18 [vite] page reload src/App.tsx');
});

test('a command in the background that has ended has no output to read', () => {
  // Given
  const { steps } = viteStartedMidAnswer();
  steps.output('bvite', VITE_READY);
  steps.output('bvite', '  VITE v7.1.4  ready in 812 ms\n');
  steps.output('bother', 'hello\n');
  steps.take('Started.');
  steps.output('bvite', '10:42:18 [vite] page reload src/App.tsx\n');

  // When
  steps.read(commandEnded('bvite', 'stopped', 'Background command "Start the dev server" was stopped'));

  // Then
  assert.deepEqual(steps.commandsToRead(), []);
});

// ClaudeSteps that have taken the answer that started the command bash-8, whose task is
// bend, in the background, and what they tell onBackground (told).
function commandLeftRunning() {
  const told: ToolStep[] = [];
  const steps = new ClaudeSteps((each) => told.push(each));
  runInBackground(steps, 'bash-8', 'bend');
  steps.take();
  return { steps, told };
}

test('a command still running in the background is stopped when claude ends', () => {
  // Given
  const { steps, told } = commandLeftRunning();

  // When
  steps.end();

  // Then
  const background = told[0]?.background;
  const expected = [
    {
      ...backgroundCall('bash-8', 'bend'),
      background: { startedAt: background?.startedAt, state: 'stopped', taskId: 'bend', endedAt: background?.endedAt },
    },
  ];
  assert.deepEqual(told, expected);
});

test('a command in the background stopped as claude ends says when it was stopped', () => {
  // Given
  const { steps, told } = commandLeftRunning();

  // When
  steps.end();

  // Then
  assert.equal(typeof told[0]?.background?.endedAt, 'number');
});

test('a command in the background stopped as claude ends is no longer followed', () => {
  // Given
  const { steps } = commandLeftRunning();

  // When
  steps.end();

  // Then
  assert.deepEqual(steps.inBackground(), []);
});

test('a command in the background stopped as claude ends has no output to read', () => {
  // Given
  const { steps } = commandLeftRunning();

  // When
  steps.end();

  // Then
  assert.deepEqual(steps.commandsToRead(), []);
});

test('stopping Claude leaves a command in the background running, as only a stop of its own ends it', () => {
  // Given
  const steps = new ClaudeSteps();
  runInBackground(steps, 'bash-9', 'bkeep');
  steps.stop();

  // When
  const taken = steps.take();

  // Then
  const expected = [{ ...backgroundCall('bash-9', 'bkeep'), background: { startedAt: backgroundOf(taken)?.startedAt, state: 'running', taskId: 'bkeep' } }];
  assert.deepEqual(taken, expected);
});

// A question call, as Claude makes it, with a preview on its first option, and its
// questions as the step keeps them: without the preview, which only asking them needs.
const ASK = call('ask-1', 'AskUserQuestion', {
  questions: [
    {
      question: 'Which layout do you want?',
      header: 'Layout',
      options: [
        { label: 'Rows', description: 'One under another.', preview: '| item |\n| item |' },
        { label: 'Grid', description: 'Side by side.' },
      ],
      multiSelect: false,
    },
  ],
});
const ASK_QUESTIONS = [
  {
    header: 'Layout',
    question: 'Which layout do you want?',
    options: [
      { label: 'Rows', description: 'One under another.' },
      { label: 'Grid', description: 'Side by side.' },
    ],
    multiSelect: false,
  },
];

// The step of ASK's call, once claude has reported its result with these details.
function answeredAsk(details: ToolUseResult) {
  const steps = new ClaudeSteps();
  steps.read(assistant([ASK]));
  const [step] = steps.read(result('ask-1', 'Your questions have been answered.', { details }));
  return step && StepKinds.isTool(step) ? step : undefined;
}

test('a question call keeps its questions without their previews', () => {
  // Given
  const steps = new ClaudeSteps();

  // When
  const read = steps.read(assistant([ASK]));

  // Then
  const expected = [{ id: 'ask-1', type: 'tool', tool: 'AskUserQuestion', kind: 'question', status: 'running', input: { questions: ASK_QUESTIONS } }];
  assert.deepEqual(read, expected);
});

test('an answered question call keeps your answers, as claude reports them', () => {
  // Given
  const details = { questions: ASK_QUESTIONS, answers: { 'Which layout do you want?': 'Grid' } };

  // When
  const step = answeredAsk(details);

  // Then
  assert.deepEqual(step?.answers, { 'Which layout do you want?': 'Grid' });
});

test('several picks that claude reports as a list are kept as one answer', () => {
  // Given
  const details = { answers: { 'Which sizes?': ['Small', 'Large'] } };

  // When
  const step = answeredAsk(details);

  // Then
  assert.deepEqual(step?.answers, { 'Which sizes?': 'Small, Large' });
});

test('a question call you replied to in your own words keeps your reply', () => {
  // Given
  const details = { questions: ASK_QUESTIONS, answers: {}, response: 'Neither, I want a list.' };

  // When
  const step = answeredAsk(details);

  // Then
  const expected = { answers: undefined, reply: 'Neither, I want a list.' };
  assert.deepEqual({ answers: step?.answers, reply: step?.reply }, expected);
});

test('gives a subagent the times it had, once its messages have been read again', () => {
  // Given
  const steps = new ClaudeSteps();
  steps.read(assistant([call('agent-1', 'Agent', { prompt: 'Look around', run_in_background: true })]));

  // When
  steps.setTimes({ 'agent-1': { startedAt: 1000 } });

  // Then
  assert.deepEqual(steps.times(), { 'agent-1': { startedAt: 1000 } });
});
