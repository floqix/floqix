// Tests for how the Add skills dialog lists the skills a search found (foundSkills.ts):
// one for each name, what holds each back, which start checked, which copy each adds,
// and what Add adds. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { FoundSkill } from '../../../../../../lib/bridge.ts';
import { FoundSkills } from './foundSkills.ts';
import { InListHoldback } from './holdback/inListHoldback.ts';
import { SameNameHoldback } from './holdback/sameNameHoldback.ts';

// A skill found in the folder searched, as within/<name>, its folder there.
function found(name: string, within: string): FoundSkill {
  const path = `C:\\searched\\${within}\\${name}`;
  return {
    path,
    name,
    description: '',
    instructions: '',
    files: [],
    scope: 'other',
    place: 'searched',
    relativePath: `${within}\\${name}`,
    forClaude: within.startsWith('.claude'),
  };
}

// The skills a search found: deploy three times, in .claude\skills first, and lint once.
function search() {
  return [found('deploy', '.claude\\skills'), found('deploy', 'one'), found('deploy', 'two'), found('lint', 'tools')];
}

test('a skill found in several folders is one skill, with its copies in the order found', () => {
  // Given
  const skills = new FoundSkills(search(), [], new Map());

  // When
  const groups = skills.groups.map((group) => [group.name, group.copies.map((copy) => copy.relativePath)]);

  // Then
  const expected = [
    ['deploy', ['.claude\\skills\\deploy', 'one\\deploy', 'two\\deploy']],
    ['lint', ['tools\\lint']],
  ];
  assert.deepEqual(groups, expected);
});

test('a skill is held back when a copy of it is in the list, or another skill there has its name', () => {
  // Given
  const added = [found('deploy', 'two'), found('lint', 'elsewhere')];

  // When
  const skills = new FoundSkills(search(), added, new Map());

  // Then
  assert.deepEqual(skills.groups.map((group) => group.holdback), [new InListHoldback(), new SameNameHoldback()]);
});

test('the skills nothing holds back start checked', () => {
  // Given
  const added = [found('lint', 'elsewhere')];

  // When
  const skills = new FoundSkills(search(), added, new Map());

  // Then
  assert.deepEqual(skills.groups.map((group) => skills.isChecked(group)), [true, false]);
});

test('a skill adds its copy in the list, else the one picked, else the first', () => {
  // Given
  const added = [found('lint', 'tools')];
  const picked = new Map([['deploy', 'C:\\searched\\one\\deploy']]);

  // When
  const skills = new FoundSkills(search(), added, picked);

  // Then
  assert.deepEqual(skills.groups.map((group) => skills.copyOf(group).relativePath), ['one\\deploy', 'tools\\lint']);
});

test('Add adds the copy of each skill checked, and none that is in the list', () => {
  // Given
  const added = [found('lint', 'tools')];
  const skills = new FoundSkills(search(), added, new Map(), new Set(['deploy', 'lint']));

  // When
  const chosen = skills.chosen();

  // Then
  assert.deepEqual(chosen.map((skill) => skill.relativePath), ['.claude\\skills\\deploy']);
});

test('unchecking a skill leaves the others checked as they were', () => {
  // Given
  const skills = new FoundSkills(search(), [], new Map());

  // When
  const checked = skills.checkedWith('deploy', false);

  // Then
  assert.deepEqual([...checked], ['lint']);
});

test("a skill's folder is the one it's in within the folder searched, or none for that folder itself", () => {
  // Given
  const skills = [found('deploy', '.claude\\skills'), { ...found('top', 'x'), relativePath: 'top' }];

  // When
  const folders = skills.map(FoundSkills.folderOf);

  // Then
  assert.deepEqual(folders, ['.claude\\skills', '']);
});
