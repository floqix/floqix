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

test('a command in the background runs on after its call returns, until claude says how it ended', () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests', run_in_background: true })]));
  const started = only(steps.read(commandStarted('bash-1', 'b2gojv064', 'Run the tests', true)));
  assert.equal(started.background?.taskId, 'b2gojv064');
  assert.equal(started.background?.state, 'running');
  assert.equal(typeof started.background?.startedAt, 'number');
  const returned = only(steps.read(result('bash-1', 'Command running in background with ID: b2gojv064.', { details: { backgroundTaskId: 'b2gojv064' } })));
  assert.equal(returned.status, 'done');
  assert.equal(returned.background?.state, 'running');
  assert.equal(returned.background?.startedAt, started.background?.startedAt);

  const ended = only(steps.read(commandEnded('b2gojv064', 'completed', 'Background command "Run the tests" completed (exit code 0)')));
  assert.equal(ended.background?.state, 'finished');
  assert.equal(ended.background?.exitCode, 0);
  assert.equal(typeof ended.background?.endedAt, 'number');
});

test('one that exits with another code failed, and one that is stopped was stopped', () => {
  const steps = new ClaudeSteps();
  runInBackground(steps, 'bash-2', 'b6ptizd7v', 'Run the tests');
  const failed = only(steps.read(commandEnded('b6ptizd7v', 'failed', 'Background command "Run the tests" failed with exit code 3')));
  assert.equal(failed.background?.state, 'failed');
  assert.equal(failed.background?.exitCode, 3);

  runInBackground(steps, 'bash-10', 'bcode', 'Run the tests');
  const nonZero = only(steps.read(commandEnded('bcode', 'completed', 'Background command "Run the tests" completed (exit code 1)')));
  assert.equal(nonZero.background?.state, 'failed');
  assert.equal(nonZero.background?.exitCode, 1);

  runInBackground(steps, 'bash-3', 'b9qq');
  const killed = only(steps.read(task('task_updated', { task_id: 'b9qq', patch: { status: 'killed', end_time: 1234 } })));
  assert.equal(killed.background?.state, 'stopped');
  assert.equal(killed.background?.endedAt, 1234);
});

test('a command in the foreground has no background, until it moves there', () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([call('bash-4', 'Bash', { command: 'npm run build', description: 'Build the app' })]));
  assert.deepEqual(steps.read(commandStarted('bash-4', 'bsx1', 'Build the app', false)), []);
  // Past its timeout, or at Ctrl+B, claude moves it, naming the task alone.
  const moved = only(steps.read(task('task_updated', { task_id: 'bsx1', patch: { is_backgrounded: true } })));
  assert.equal(moved.background?.taskId, 'bsx1');
  assert.equal(moved.background?.state, 'running');
  const returned = only(steps.read(result('bash-4', 'Command was moved to the background (ID: bsx1).', { details: { backgroundTaskId: 'bsx1' } })));
  assert.equal(returned.background?.state, 'running');
});

test('a command whose result says it went to the background gets its task even without task_started', () => {
  const steps = new ClaudeSteps();
  steps.read(assistant([call('bash-5', 'Bash', { command: 'npm run dev', description: 'Start the dev server', run_in_background: true })]));
  const returned = only(steps.read(result('bash-5', 'Command running in background with ID: bk2.', { details: { backgroundTaskId: 'bk2' } })));
  assert.equal(returned.background?.taskId, 'bk2');
  assert.equal(returned.background?.state, 'running');
  assert.deepEqual(steps.commandsToRead(), ['bk2']);
});

test('a command running in the background is followed after its answer, until it ends', () => {
  const told: ToolStep[] = [];
  const steps = new ClaudeSteps((each) => told.push(each));
  runInBackground(steps, 'bash-6', 'bdev');
  assert.equal(only(steps.take('Started.')).background?.state, 'running');
  assert.deepEqual(
    steps.inBackground().map((each) => each.id),
    ['bash-6'],
  );
  assert.equal(steps.anyInBackground(), true);

  assert.deepEqual(steps.read(commandEnded('bdev', 'completed', 'Background command "Start the dev server" completed (exit code 1)')), []);
  assert.equal(told.at(-1)?.background?.state, 'failed');
  assert.deepEqual(steps.inBackground(), []);
  assert.equal(steps.anyInBackground(), false);
  // Once it has ended, it's forgotten.
  steps.read(task('task_updated', { task_id: 'bdev', patch: { status: 'running' } }));
  assert.equal(told.length, 1);
});

test('the last line a command printed is kept on its step, of its answer or of one already taken', () => {
  const told: ToolStep[] = [];
  const steps = new ClaudeSteps((each) => told.push(each));
  runInBackground(steps, 'bash-7', 'bvite');
  assert.deepEqual(steps.commandsToRead(), ['bvite']);
  const read = only(steps.output('bvite', '> vite\n\n  VITE v7.1.4  ready in 812 ms\n'));
  assert.equal(read.background?.lastLine, 'VITE v7.1.4  ready in 812 ms');
  // The same line again changes nothing, and a task claude doesn't have is no one's.
  assert.deepEqual(steps.output('bvite', '  VITE v7.1.4  ready in 812 ms\n'), []);
  assert.deepEqual(steps.output('bother', 'hello\n'), []);

  steps.take('Started.');
  assert.deepEqual(steps.commandsToRead(), ['bvite']);
  assert.deepEqual(steps.output('bvite', '10:42:18 [vite] page reload src/App.tsx\n'), []);
  assert.equal(told.at(-1)?.background?.lastLine, '10:42:18 [vite] page reload src/App.tsx');
  steps.read(commandEnded('bvite', 'stopped', 'Background command "Start the dev server" was stopped'));
  assert.deepEqual(steps.commandsToRead(), []);
});

test('a command still running in the background is stopped when claude ends', () => {
  const told: ToolStep[] = [];
  const steps = new ClaudeSteps((each) => told.push(each));
  runInBackground(steps, 'bash-8', 'bend');
  steps.take();
  steps.end();
  assert.equal(only(told).background?.state, 'stopped');
  assert.equal(typeof told[0].background?.endedAt, 'number');
  assert.deepEqual(steps.inBackground(), []);
  assert.deepEqual(steps.commandsToRead(), []);
});

test('stopping Claude leaves a command in the background running, as only a stop of its own ends it', () => {
  const steps = new ClaudeSteps();
  runInBackground(steps, 'bash-9', 'bkeep');
  steps.stop();
  const kept = only(steps.take());
  assert.equal(kept.status, 'done');
  assert.equal(kept.background?.state, 'running');
});
