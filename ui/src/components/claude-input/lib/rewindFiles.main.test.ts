// Tests for putting the files Claude changed back as they were (rewindFiles.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import { test } from 'node:test';
import { RewindFiles } from './rewindFiles.main.ts';

test("claude's answer says which files would change, or why none can", () => {
  const files = [path.resolve('project', 'a.txt'), path.resolve('project', 'b.txt')];
  assert.deepEqual(RewindFiles.rewindOf({ canRewind: true, filesChanged: [...files, 7], insertions: 1, deletions: 2 }), { files });
  // The rewind itself names no files.
  assert.deepEqual(RewindFiles.rewindOf({ canRewind: true, skippedLinks: 0 }), { files: [] });
  assert.deepEqual(RewindFiles.rewindOf({ canRewind: false, error: 'No file checkpoint found for this message.' }), {
    error: 'No file checkpoint found for this message.',
  });
  assert.deepEqual(RewindFiles.rewindOf(undefined), { error: "Claude couldn't put the files back." });
  assert.deepEqual(RewindFiles.rewindOf({ canRewind: 'yes', error: 3 }), { error: "Claude couldn't put the files back." });
});

test("the confirmation names a file by its path from the session's folder, or by its whole path elsewhere", () => {
  const folder = path.resolve('project');
  const outside = path.resolve('elsewhere', 'notes.md');
  const beside = path.resolve('project-copy', 'c.txt');
  const files = [path.join(folder, 'src', 'a.ts'), path.join(folder, '..name.txt'), outside, beside];
  assert.deepEqual(RewindFiles.previewOf({ files }, folder), {
    files: [path.join('src', 'a.ts'), '..name.txt', outside, beside],
  });
  assert.deepEqual(RewindFiles.previewOf({ files: [] }, folder), { files: [] });
});

test("the confirmation says why no file can be put back, in words that follow \"Files can't be restored: \"", () => {
  const folder = path.resolve('project');
  assert.deepEqual(RewindFiles.previewOf({ error: 'No file checkpoint found for this message.' }, folder), {
    unavailable: 'the agent kept no copy of them from before this exchange',
  });
  assert.deepEqual(RewindFiles.previewOf({ error: 'File rewinding is not enabled.' }, folder), {
    unavailable: "file checkpointing is turned off in Claude Code's settings",
  });
  assert.deepEqual(RewindFiles.previewOf({ error: 'Something else.' }, folder), { unavailable: 'Something else.' });
});

test('nothing goes to claude but IDs', async () => {
  const rewind = await RewindFiles.rewind({ sessionId: '--help', messageId: crypto.randomUUID(), cwd: undefined, dryRun: true });
  assert.deepEqual(rewind, { error: "The app couldn't tell which message to go back to." });
});

// Started as a rollback starts it, on a session that isn't there, claude looks for the
// session, which it does without calling the model, and says it isn't there. Skipped
// where claude isn't installed.
test('a session that is not there can have no files put back', { timeout: 90_000 }, async (t) => {
  const missing = crypto.randomUUID();
  const rewind = await RewindFiles.rewind({ sessionId: missing, messageId: crypto.randomUUID(), cwd: undefined, dryRun: true });
  if (rewind.error?.startsWith('Could not find the claude command')) {
    t.skip('claude is not installed');
    return;
  }
  assert.equal(rewind.files, undefined);
  assert.match(rewind.error ?? '', new RegExp(`No conversation found with session ID: ${missing}`));
});
