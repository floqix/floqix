// Tests for how the + menu's list of skills orders them and finds the ones you type
// (searchSkills.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SessionSkill } from '../../../../../../../../../lib/bridge.ts';
import { SearchSkills } from './searchSkills.ts';

function skill(name: string, description = ''): SessionSkill {
  return { path: `/skills/${name}`, name, description };
}

const SKILLS = [
  skill('xlsx-sheets', 'Builds spreadsheets, and exports them to PDF.'),
  skill('pdf-forms', 'Fills in PDF forms.'),
  skill('code-review', 'Reviews a diff before a pull request.'),
  skill('pdf-extract', 'Pulls text out of PDF files.'),
  skill('review', 'Reviews writing for clarity.'),
  skill('preview-pdf', 'Shows a PDF.'),
];

const names = (skills: SessionSkill[]) => skills.map((each) => each.name);

test('lists every skill A to Z when nothing is typed', () => {
  // Given
  const typed = '  ';

  // When
  const found = SearchSkills.search(SKILLS, typed);

  // Then
  assert.deepEqual(names(found), ['code-review', 'pdf-extract', 'pdf-forms', 'preview-pdf', 'review', 'xlsx-sheets']);
});

test('sorts skills A to Z by name', () => {
  // Given
  const skills = SKILLS;

  // When
  const sorted = SearchSkills.sortedByName(skills);

  // Then
  assert.deepEqual(names(sorted), ['code-review', 'pdf-extract', 'pdf-forms', 'preview-pdf', 'review', 'xlsx-sheets']);
});

test('puts names that start with what was typed first, then parts of names, then descriptions', () => {
  // Given
  const typed = 'pdf';

  // When
  const found = SearchSkills.search(SKILLS, typed);

  // Then
  assert.deepEqual(names(found), ['pdf-extract', 'pdf-forms', 'preview-pdf', 'xlsx-sheets']);
});

test('puts a name that is what was typed above one that starts with it', () => {
  // Given
  const typed = 'Review';

  // When
  const found = SearchSkills.search(SKILLS, typed);

  // Then
  assert.deepEqual(names(found), ['review', 'code-review', 'preview-pdf']);
});

test('takes spaces as hyphens in a name', () => {
  // Given
  const typed = 'pdf forms';

  // When
  const found = SearchSkills.search(SKILLS, typed);

  // Then
  assert.deepEqual(names(found), ['pdf-forms']);
});

test('needs every word in a description', () => {
  // Given
  const typed = ['pull request', 'nothing like it'];

  // When
  const found = typed.map((each) => names(SearchSkills.search(SKILLS, each)));

  // Then
  assert.deepEqual(found, [['code-review'], []]);
});
