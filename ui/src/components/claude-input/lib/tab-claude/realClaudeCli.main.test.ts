// Tests for the claude that's installed, as a chat works with it (realClaudeCli.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ClaudeCommand } from '../../claudeCommand.main.ts';
import { RealClaudeCli } from './realClaudeCli.main.ts';

// Whether a line claude printed is its answer to the request below.
function isSettingsAnswer(line: string) {
  try {
    const message = JSON.parse(line);
    return message.type === 'control_response' && message.response?.request_id === 'settings';
  } catch {
    return false;
  }
}

// Whether claude is installed: whether it starts, as it does here only to say its version.
function claudeIsInstalled() {
  const child = ClaudeCommand.spawn(['--version']);
  return new Promise<boolean>((resolve) => {
    child.on('error', (error: NodeJS.ErrnoException) => resolve(error.code !== 'ENOENT'));
    child.on('close', () => resolve(true));
  });
}

// Starts claude as the app does and asks it for its settings, which it answers without
// calling the model, then closes its stdin. Skipped where claude isn't installed.
test('what claude prints comes through, and its end once its stdin closes', { timeout: 60_000 }, async (t) => {
  // Given
  if (!(await claudeIsInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const cli = new RealClaudeCli(['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'], undefined);
  t.after(() => cli.end());

  // When
  // How claude ended: whether it answered, and with what code it exited, or why it
  // couldn't start.
  const ended = await new Promise<{ answered: boolean; code: number | null; error?: string }>((resolve) => {
    let output = '';
    let answered = false;
    cli.on('stdout', (text) => {
      output += text;
      if (!answered && output.split('\n').some(isSettingsAnswer)) {
        answered = true;
        cli.end();
      }
    });
    cli.on('error', (error) => resolve({ answered, code: null, error: error.message }));
    cli.on('close', (code) => resolve({ answered, code }));
    cli.write(`${JSON.stringify({ type: 'control_request', request_id: 'settings', request: { subtype: 'get_settings' } })}\n`);
  });

  // Then
  assert.deepEqual(ended, { answered: true, code: 0 });
});
