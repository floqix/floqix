// Tests for how the app starts claude (claudeCommand.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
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

// Whether claude isn't installed, as the app can't find it to start it, asked only for
// its version, which it gives without calling the model.
function claudeIsMissing() {
  return new Promise<boolean>((resolve) => {
    const child = ClaudeCommand.spawn(['--version']);
    child.stdout.resume();
    child.stderr.resume();
    child.on('error', (error: NodeJS.ErrnoException) => resolve(error.code === 'ENOENT'));
    child.on('close', () => resolve(false));
  });
}

// The Performance page measures the claude processes the app started that still run (see
// BusyMeasures). Skipped where claude isn't installed.
test('a claude it starts counts as running', { timeout: 60_000 }, async (t) => {
  // Given
  if (await claudeIsMissing()) {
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
  if (await claudeIsMissing()) {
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

// Whether a line claude printed is its answer to the request below.
function isSettingsAnswer(line: string) {
  try {
    const message = JSON.parse(line);
    return message.type === 'control_response' && message.response?.request_id === 'settings';
  } catch {
    return false;
  }
}

// Starts claude as the app does, from an app with the debugger's option in its
// environment, and asks it for its settings, which it answers without calling the
// model. Skipped where claude isn't installed.
test('claude starts from an app started in a terminal where VS Code debugs Node', { timeout: 60_000 }, async (t) => {
  // Given
  if (await claudeIsMissing()) {
    t.skip('claude is not installed');
    return;
  }
  const before = process.env.NODE_OPTIONS;
  process.env.NODE_OPTIONS = DEBUGGER_OPTION;
  t.after(() => {
    if (before === undefined) delete process.env.NODE_OPTIONS;
    else process.env.NODE_OPTIONS = before;
  });
  const child = ClaudeCommand.spawn(['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose']);
  t.after(() => child.kill());

  // When
  // How claude ended: whether it answered, and with what code it exited. It fails with
  // the error claude couldn't start with, if any.
  const ended = await new Promise<{ answered: boolean; code: number | null }>((resolve, reject) => {
    let output = '';
    let answered = false;
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => {
      output += chunk;
      if (!answered && output.split('\n').some(isSettingsAnswer)) {
        answered = true;
        // Closing stdin lets claude exit.
        child.stdin.end();
      }
    });
    child.on('error', reject);
    child.on('close', (code) => resolve({ answered, code }));
    child.stdin.on('error', () => {});
    child.stdin.write(`${JSON.stringify({ type: 'control_request', request_id: 'settings', request: { subtype: 'get_settings' } })}\n`);
  });

  // Then
  assert.ok(ended.answered, `claude exited with code ${ended.code} before it answered`);
});
