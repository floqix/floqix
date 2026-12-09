// Tests for how the app starts claude (claudeCommand.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ClaudeCommand } from './claudeCommand.main.ts';

// One of the options VS Code's debugger puts in NODE_OPTIONS in VS Code's terminals.
// Started from one, the app passed it on, and claude exited at once, printing nothing.
const DEBUGGER_OPTION = '--inspect-publish-uid=http';

test("claude doesn't get the app's NODE_OPTIONS, in any case, and gets the rest", () => {
  const env = { PATH: 'bin', NODE_OPTIONS: DEBUGGER_OPTION, node_options: DEBUGGER_OPTION, OTHER: 'kept' };
  assert.deepEqual(ClaudeCommand.environment(env), { PATH: 'bin', OTHER: 'kept', CLAUDE_CODE_ENABLE_SDK_FILE_CHECKPOINTING: 'true' });
});

// Without them, a rollback could only roll back the conversation, not the files.
test('claude keeps file checkpoints, whatever the app was started with, unless its own settings turn them off', () => {
  const env = { enable_sdk: 'x', claude_code_enable_sdk_file_checkpointing: 'false', CLAUDE_CODE_DISABLE_FILE_CHECKPOINTING: '1' };
  assert.deepEqual(ClaudeCommand.environment(env), {
    enable_sdk: 'x',
    CLAUDE_CODE_DISABLE_FILE_CHECKPOINTING: '1',
    CLAUDE_CODE_ENABLE_SDK_FILE_CHECKPOINTING: 'true',
  });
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
  const before = process.env.NODE_OPTIONS;
  process.env.NODE_OPTIONS = DEBUGGER_OPTION;
  t.after(() => {
    if (before === undefined) delete process.env.NODE_OPTIONS;
    else process.env.NODE_OPTIONS = before;
  });

  const child = ClaudeCommand.spawn(['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose']);
  t.after(() => child.kill());
  // How claude ended: missing when it isn't installed, or whether it answered, and with
  // what code it exited.
  const ended = await new Promise<{ missing?: boolean; error?: Error; answered?: boolean; code?: number | null }>((resolve) => {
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
    child.on('error', (error: NodeJS.ErrnoException) => resolve({ missing: error.code === 'ENOENT', error }));
    child.on('close', (code) => resolve({ answered, code }));
    child.stdin.on('error', () => {});
    child.stdin.write(`${JSON.stringify({ type: 'control_request', request_id: 'settings', request: { subtype: 'get_settings' } })}\n`);
  });

  if (ended.missing) {
    t.skip('claude is not installed');
    return;
  }
  assert.ifError(ended.error);
  assert.ok(ended.answered, `claude exited with code ${ended.code} before it answered`);
});
