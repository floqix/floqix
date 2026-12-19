// Tests for the claude that's installed, as a chat works with it (realClaudeCli.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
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

// Starts claude as the app does and asks it for its settings, which it answers without
// calling the model, then closes its stdin. Skipped where claude isn't installed.
test('what claude prints comes through, and its end once its stdin closes', { timeout: 60_000 }, async (t) => {
  const cli = new RealClaudeCli(['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'], undefined);
  t.after(() => cli.end());
  // How claude ended: missing when it isn't installed, or whether it answered, and with
  // what code it exited.
  const ended = await new Promise<{ missing?: boolean; answered?: boolean; code?: number | null }>((resolve) => {
    let output = '';
    let answered = false;
    cli.on('stdout', (text) => {
      output += text;
      if (!answered && output.split('\n').some(isSettingsAnswer)) {
        answered = true;
        cli.end();
      }
    });
    cli.on('error', (error) => resolve({ missing: error.code === 'ENOENT' }));
    cli.on('close', (code) => resolve({ answered, code }));
    cli.write(`${JSON.stringify({ type: 'control_request', request_id: 'settings', request: { subtype: 'get_settings' } })}\n`);
  });

  if (ended.missing) {
    t.skip('claude is not installed');
    return;
  }
  assert.ok(ended.answered, `claude exited with code ${ended.code} before it answered`);
  assert.equal(ended.code, 0);
});
