// Tests for the name Claude gives a task (taskName.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TaskName } from './taskName.main.ts';

test('a name is put on one line, as the Tasks page has it', () => {
  // Given
  const given = ' Mulch\n  the beds ';

  // When
  const name = new TaskName(given);

  // Then
  assert.equal(name.value, 'Mulch the beds');
});

test('a name that is blank or longer than a task takes has a problem that says so, and one as long as it takes has none', () => {
  // Given
  const given = ['', ' \n ', 'M'.repeat(101), 'M'.repeat(100)];

  // When
  const problems = given.map((each) => new TaskName(each).problem());

  // Then
  const blank = 'name must say what there is to do.';
  assert.deepEqual(problems, [blank, blank, "name must be at most 100 characters, and it's 101. The rest can go in description.", undefined]);
});
