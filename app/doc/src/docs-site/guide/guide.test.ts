import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import { Repository } from '../repository/repository.ts';
import { Guide } from './guide.ts';

test('has an entry for each of its sections, which opens it on GitHub', (t) => {
  // Given
  const { path } = new TempFolder(t).write(
    'docs/guide.md',
    "# Guide\n\n[Sessions](#sessions)\n\n## Sessions\n\nA conversation with *Claude*.\n\n### What's next\n\n- Forks\n- Rollbacks\n",
  );

  // When
  const entries = new Guide(path, new Repository(path)).entries();

  // Then
  const url = 'https://github.com/floqix/floqix/blob/main/docs/guide.md';
  assert.deepEqual(entries, [
    { title: 'Sessions', place: 'Guide on GitHub', url: `${url}#sessions`, text: 'A conversation with Claude.' },
    { title: 'What’s next', place: 'Guide on GitHub', url: `${url}#whats-next`, text: 'Forks Rollbacks' },
  ]);
});
