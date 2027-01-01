// Tests for what a rollback's confirmation says of the files (rewindPreview.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { RewindPreview } from './rewindPreview.main.ts';

test("the confirmation names a file by its path from the session's folder, or by its absolute path elsewhere", () => {
  // Given
  const folder = path.resolve('project');
  const outside = path.resolve('elsewhere', 'notes.md');
  const beside = path.resolve('project-copy', 'c.txt');
  const rewinds = [{ files: [path.join(folder, 'src', 'a.ts'), path.join(folder, '..name.txt'), outside, beside] }, { files: [] }];

  // When
  const previews = rewinds.map((rewind) => RewindPreview.of(rewind, folder));

  // Then
  assert.deepEqual(previews, [{ files: [path.join('src', 'a.ts'), '..name.txt', outside, beside] }, { files: [] }]);
});

test("the confirmation says why no file can be restored, in words that follow \"Files can't be restored: \"", () => {
  // Given
  const folder = path.resolve('project');
  const errors = ['No file checkpoint found for this message.', 'File rewinding is not enabled.', 'Something else.'];

  // When
  const previews = errors.map((error) => RewindPreview.of({ error }, folder));

  // Then
  assert.deepEqual(previews, [
    { unavailable: 'Claude Code kept no checkpoint of them from before this turn' },
    { unavailable: "file checkpointing is turned off in Claude Code's settings" },
    { unavailable: 'Something else.' },
  ]);
});
