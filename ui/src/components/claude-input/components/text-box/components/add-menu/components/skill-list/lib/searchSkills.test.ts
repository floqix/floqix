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
  assert.deepEqual(names(SearchSkills.search(SKILLS, '  ')), names(SearchSkills.byName(SKILLS)));
  assert.deepEqual(names(SearchSkills.byName(SKILLS)), ['code-review', 'pdf-extract', 'pdf-forms', 'preview-pdf', 'review', 'xlsx-sheets']);
});

test('puts names that start with what was typed first, then parts of names, then descriptions', () => {
  assert.deepEqual(names(SearchSkills.search(SKILLS, 'pdf')), ['pdf-extract', 'pdf-forms', 'preview-pdf', 'xlsx-sheets']);
});

test('puts a name that is what was typed above one that starts with it', () => {
  assert.deepEqual(names(SearchSkills.search(SKILLS, 'Review')), ['review', 'code-review', 'preview-pdf']);
});

test('takes spaces as hyphens in a name, and needs every word in a description', () => {
  assert.deepEqual(names(SearchSkills.search(SKILLS, 'pdf forms')), ['pdf-forms']);
  assert.deepEqual(names(SearchSkills.search(SKILLS, 'pull request')), ['code-review']);
  assert.deepEqual(names(SearchSkills.search(SKILLS, 'nothing like it')), []);
});
