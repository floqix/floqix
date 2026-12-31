// Tests for ProjectCopies (projectCopies.ts), with what the app's tests show only now and then: a
// project's .floqix folder while the app is putting something in place there.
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

test("a copy isn't gone while the record of the copies is missing, only once it no longer has it", async (t) => {
  // Given
  const copies = new ProjectCopies(AppFolders.make(t), 'garden');
  copies.change('skills/compost/SKILL.md', 'Turn the compost.\n');

  // When
  const gone = copies.gone('skills/compost');
  copies.change('copies.json', '{"skills/seeds":{}}');

  // Then
  assert.equal((await gone)['copies.json'], '{"skills/seeds":{}}');
});
