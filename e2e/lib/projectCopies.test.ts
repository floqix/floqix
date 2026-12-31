// Tests for ProjectCopies (projectCopies.ts), with what the app's tests show only now and then: that
// what the app is still putting in place in a project's .floqix folder doesn't count.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AppFolders } from './app-folders/appFolders.ts';
import { ProjectCopies } from './projectCopies.ts';

test('what the app is still putting in place is none of the files of the folder', async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const copies = new ProjectCopies(folders, 'garden');
  copies.change('copies.json', '{"skills/compost":{}}');
  copies.change('.partial-fUAnMH/old', '{}');
  copies.change('skills/.partial-a1B2c3/new/SKILL.md', 'Sow the seeds.\n');

  // When
  const files = await copies.made('skills/compost');

  // Then
  assert.deepEqual(files, { 'copies.json': '{"skills/compost":{}}' });
});
