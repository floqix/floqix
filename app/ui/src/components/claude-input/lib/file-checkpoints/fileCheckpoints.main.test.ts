// Tests for restoring the files Claude changed (fileCheckpoints.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { test } from 'node:test';
import { TestClaudeProcess } from '../../../../lib/claude-client/testClaudeProcess.main.ts';
import { FileCheckpoints } from './fileCheckpoints.main.ts';

test('nothing goes to claude but IDs', async () => {
  // Given
  const point = { sessionId: '--help', messageId: crypto.randomUUID(), cwd: undefined };

  // When
  const problem = await FileCheckpoints.restore(point);

  // Then
  assert.equal(problem, "The app couldn't tell which message to go back to.");
});

// Started as a rollback starts it, on a session that isn't there, claude looks for the
// session, which it does without calling the model, and says it isn't there. Skipped
// where claude isn't installed.
test('a session that is not there can have no files restored', { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const missing = crypto.randomUUID();

  // When
  const preview = await FileCheckpoints.preview({ sessionId: missing, messageId: crypto.randomUUID(), cwd: undefined });

  // Then
  // claude's words for why may say more, so only these are looked for in them.
  const expected = { files: undefined, saysWhy: true };
  assert.deepEqual({ files: preview.files, saysWhy: preview.unavailable?.includes(`No conversation found with session ID: ${missing}`) }, expected);
});
