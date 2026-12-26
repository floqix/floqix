// Tests for restoring the files Claude changed (rewindFiles.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import { test } from 'node:test';
import { ClaudeCommand } from '../../../lib/claudeCommand.main.ts';
import { RewindFiles } from './rewindFiles.main.ts';

// Whether claude is installed: whether it starts, as it does here only to say its version.
function claudeIsInstalled() {
  const child = ClaudeCommand.spawn(['--version']);
  return new Promise<boolean>((resolve) => {
    child.on('error', (error: NodeJS.ErrnoException) => resolve(error.code !== 'ENOENT'));
    child.on('close', () => resolve(true));
  });
}

test("claude's answer says which files would change", () => {
  // Given
  const files = [path.resolve('project', 'a.txt'), path.resolve('project', 'b.txt')];
  const replies = [
    { canRewind: true, filesChanged: [...files, 7], insertions: 1, deletions: 2 },
    // The rewind itself names no files.
    { canRewind: true, skippedLinks: 0 },
  ];

  // When
  const rewinds = replies.map(RewindFiles.rewindOf);

  // Then
  assert.deepEqual(rewinds, [{ files }, { files: [] }]);
});

test("claude's answer says why no file can change", () => {
  // Given
  const replies = [{ canRewind: false, error: 'No file checkpoint found for this message.' }, undefined, { canRewind: 'yes', error: 3 }];

  // When
  const rewinds = replies.map(RewindFiles.rewindOf);

  // Then
  assert.deepEqual(rewinds, [
    { error: 'No file checkpoint found for this message.' },
    { error: "Claude couldn't restore the files." },
    { error: "Claude couldn't restore the files." },
  ]);
});

test('nothing goes to claude but IDs', async () => {
  // Given
  const request = { sessionId: '--help', messageId: crypto.randomUUID(), cwd: undefined, dryRun: true };

  // When
  const rewind = await RewindFiles.rewind(request);

  // Then
  assert.deepEqual(rewind, { error: "The app couldn't tell which message to go back to." });
});

// Started as a rollback starts it, on a session that isn't there, claude looks for the
// session, which it does without calling the model, and says it isn't there. Skipped
// where claude isn't installed.
test('a session that is not there can have no files restored', { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await claudeIsInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const missing = crypto.randomUUID();

  // When
  const rewind = await RewindFiles.rewind({ sessionId: missing, messageId: crypto.randomUUID(), cwd: undefined, dryRun: true });

  // Then
  // claude's words for why may say more, so only these are looked for in them.
  const expected = { files: undefined, saysWhy: true };
  assert.deepEqual({ files: rewind.files, saysWhy: rewind.error?.includes(`No conversation found with session ID: ${missing}`) }, expected);
});
