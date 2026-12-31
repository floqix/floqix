// Tests for how the app starts claude (claudeCommand.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { TestClaudeProcess } from '../claude-client/testClaudeProcess.main.ts';
import { ClaudeCommand } from './claudeCommand.main.ts';

// One of the options VS Code's debugger puts in NODE_OPTIONS in VS Code's terminals.
// Started from one, the app passed it on, and claude exited at once, printing nothing.
const DEBUGGER_OPTION = '--inspect-publish-uid=http';

test("claude doesn't get the app's NODE_OPTIONS, in any case, and gets the rest", () => {
  // Given
  const env = { PATH: 'bin', NODE_OPTIONS: DEBUGGER_OPTION, node_options: DEBUGGER_OPTION, OTHER: 'kept' };

  // When
  const environment = ClaudeCommand.environment(env);

  // Then
  const expected = {
    PATH: 'bin',
    OTHER: 'kept',
    CLAUDE_CODE_ENABLE_SDK_FILE_CHECKPOINTING: 'true',
    CLAUDE_CODE_QUESTION_PREVIEW_FORMAT: 'markdown',
  };
  assert.deepEqual(environment, expected);
});

// Without them, a rollback could only roll back the conversation, not the files.
test('claude keeps file checkpoints, whatever the app was started with, unless its own settings turn them off', () => {
  // Given
  const env = { enable_sdk: 'x', claude_code_enable_sdk_file_checkpointing: 'false', CLAUDE_CODE_DISABLE_FILE_CHECKPOINTING: '1' };

  // When
  const environment = ClaudeCommand.environment(env);

  // Then
  const expected = {
    enable_sdk: 'x',
    CLAUDE_CODE_DISABLE_FILE_CHECKPOINTING: '1',
    CLAUDE_CODE_ENABLE_SDK_FILE_CHECKPOINTING: 'true',
    CLAUDE_CODE_QUESTION_PREVIEW_FORMAT: 'markdown',
  };
  assert.deepEqual(environment, expected);
});

// The chat shows a preview beside the options of a question Claude asks you, where one
// helps (see QuestionStep), and only in Markdown, as plain text for a box in mono.
test("Claude gives its questions' options previews in Markdown, whatever the app was started with", () => {
  // Given
  const env = { claude_code_question_preview_format: 'html' };

  // When
  const environment = ClaudeCommand.environment(env);

  // Then
  assert.equal(environment.CLAUDE_CODE_QUESTION_PREVIEW_FORMAT, 'markdown');
});

test('a command says why claude couldn\'t start for it, also where Node throws that, as while claude.exe is being updated', async (t) => {
  // Given
  const busy = Object.assign(new Error('spawn EBUSY'), { code: 'EBUSY' });
  t.mock.method(ClaudeCommand, 'spawn', () => {
    throw busy;
  });

  // When
  const outcome = await ClaudeCommand.run(['plugin', 'list'], 1000);

  // Then
  assert.deepEqual(outcome, { stdout: '', said: '', error: busy });
});

// The Performance page measures the claude processes the app started that still run (see
// BusyMeasures). Skipped where claude isn't installed.
test('a claude it starts counts as running', { timeout: 60_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }

  // When
  const child = ClaudeCommand.spawn(['--version']);
  child.stdout.resume();
  child.stderr.resume();

  // Then
  assert.equal(ClaudeCommand.running().includes(child.pid ?? -1), true);
});

test("a claude that has exited doesn't count as running", { timeout: 60_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const child = ClaudeCommand.spawn(['--version']);
  child.stdout.resume();
  child.stderr.resume();

  // When
  await once(child, 'exit');

  // Then
  assert.equal(ClaudeCommand.running().includes(child.pid ?? -1), false);
});

// Starts claude as the app does, from an app with the debugger's option in its
// environment, and asks it for its settings, which it answers without calling the
// model. Skipped where claude isn't installed.
test('claude starts from an app started in a terminal where VS Code debugs Node', { timeout: 60_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const before = process.env.NODE_OPTIONS;
  process.env.NODE_OPTIONS = DEBUGGER_OPTION;
  t.after(() => {
    if (before === undefined) delete process.env.NODE_OPTIONS;
    else process.env.NODE_OPTIONS = before;
  });
  const claude = new TestClaudeProcess([]);
  t.after(() => claude.stop());

  // When
  const settings = await claude.client.settings();

  // Then
  assert.ok(settings, 'claude exited before it answered');
});
