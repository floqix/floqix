// Tests for the rows of the + menu's list of skills: their order, and the ones that match what
// you type (skillListEntries.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SessionSkill } from '../../../../../../../../../lib/bridge.ts';
import { SkillListEntries } from './skillListEntries.ts';
import type { SkillListEntry } from './skillListEntry.ts';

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

const keys = (entries: SkillListEntry[]) => entries.map((entry) => entry.key);

test('lists every skill A to Z when nothing is typed', () => {
  // Given
  const typed = '  ';

  // When
  const found = SkillListEntries.search(SKILLS, typed);

  // Then
  assert.deepEqual(names(found), ['code-review', 'pdf-extract', 'pdf-forms', 'preview-pdf', 'review', 'xlsx-sheets']);
});

test('sorts skills A to Z by name', () => {
  // Given
  const skills = SKILLS;

  // When
  const sorted = SkillListEntries.sortedByName(skills);

  // Then
  assert.deepEqual(names(sorted), ['code-review', 'pdf-extract', 'pdf-forms', 'preview-pdf', 'review', 'xlsx-sheets']);
});

test('puts names that start with what was typed first, then parts of names, then descriptions', () => {
  // Given
  const typed = 'pdf';

  // When
  const found = SkillListEntries.search(SKILLS, typed);

  // Then
  assert.deepEqual(names(found), ['pdf-extract', 'pdf-forms', 'preview-pdf', 'xlsx-sheets']);
});

test('puts a name that is what was typed above one that starts with it', () => {
  // Given
  const typed = 'Review';

  // When
  const found = SkillListEntries.search(SKILLS, typed);

  // Then
  assert.deepEqual(names(found), ['review', 'code-review', 'preview-pdf']);
});

test('takes spaces as hyphens in a name', () => {
  // Given
  const typed = 'pdf forms';

  // When
  const found = SkillListEntries.search(SKILLS, typed);

  // Then
  assert.deepEqual(names(found), ['pdf-forms']);
});

test('needs every word in a description', () => {
  // Given
  const typed = ['pull request', 'nothing like it'];

  // When
  const found = typed.map((each) => names(SkillListEntries.search(SKILLS, each)));

  // Then
  assert.deepEqual(found, [['code-review'], []]);
});

test("lists the session's skills, then the recent ones, then all A to Z, then those always on", () => {
  // Given
  const library: SessionSkill[] = [...SKILLS, { ...skill('house-style'), always: 'project' }];

  // When
  const entries = SkillListEntries.of(library, '', ['/skills/review'], ['/skills/pdf-forms']);

  // Then
  assert.deepEqual(keys(entries), [
    'heading:In this session',
    'In this session:/skills/review',
    'heading:Recently used',
    'Recently used:/skills/pdf-forms',
    'heading:All skills',
    'All skills:/skills/code-review',
    'All skills:/skills/pdf-extract',
    'All skills:/skills/pdf-forms',
    'All skills:/skills/preview-pdf',
    'All skills:/skills/review',
    'All skills:/skills/xlsx-sheets',
    'heading:Always on',
    'Always on:/skills/house-style',
  ]);
});

test("leaves the session's skills out of the recent ones", () => {
  // Given
  const recent = ['/skills/review', '/skills/pdf-forms'];

  // When
  const entries = SkillListEntries.of(SKILLS, '', ['/skills/review'], recent);

  // Then
  assert.deepEqual(keys(entries).filter((key) => key.startsWith('Recently used:')), ['Recently used:/skills/pdf-forms']);
});

test('lists five recent skills at most, the latest first', () => {
  // Given
  const recent = ['/skills/xlsx-sheets', '/skills/review', '/skills/preview-pdf', '/skills/pdf-extract', '/skills/pdf-forms', '/skills/code-review'];

  // When
  const entries = SkillListEntries.of(SKILLS, '', [], recent);

  // Then
  assert.deepEqual(keys(entries).filter((key) => key.startsWith('Recently used:')), [
    'Recently used:/skills/xlsx-sheets',
    'Recently used:/skills/review',
    'Recently used:/skills/preview-pdf',
    'Recently used:/skills/pdf-extract',
    'Recently used:/skills/pdf-forms',
  ]);
});

test('leaves out the heading of a group with no skills', () => {
  // Given
  const library = SKILLS;

  // When
  const entries = SkillListEntries.of(library, '', [], []);

  // Then
  assert.deepEqual(keys(entries).filter((key) => key.startsWith('heading:')), ['heading:All skills']);
});

test('lists only the skills that match what was typed, best first, under no heading', () => {
  // Given
  const typed = 'pdf';

  // When
  const entries = SkillListEntries.of(SKILLS, typed, ['/skills/review'], ['/skills/pdf-forms']);

  // Then
  assert.deepEqual(keys(entries), ['found:/skills/pdf-extract', 'found:/skills/pdf-forms', 'found:/skills/preview-pdf', 'found:/skills/xlsx-sheets']);
});
