// Tests for the rows of the + menu's list of skills: their order, and the ones that match what
// you type (skillListEntries.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SessionSkill } from '../../../../../../../../../lib/bridge.ts';
import { SkillListEntries } from './skillListEntries.ts';
import type { SkillListEntry } from './skillListEntry.ts';
import { SkillListSkill } from './skillListSkill.ts';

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

test('in a project, lists the skills that are off there to install, then those that are on', () => {
  // Given
  const library: SessionSkill[] = SKILLS.map((each) => ({ ...each, isOnInProject: each.name !== 'review' && each.name !== 'code-review' }));

  // When
  const entries = SkillListEntries.of(library, '', [], ['/skills/review', '/skills/pdf-forms']);

  // Then
  assert.deepEqual(keys(entries), [
    'heading:Recently used',
    'Recently used:/skills/review',
    'heading:Off in this project',
    'Off in this project:/skills/code-review',
    'Off in this project:/skills/review',
    'heading:On in this project',
    'On in this project:/skills/pdf-extract',
    'On in this project:/skills/pdf-forms',
    'On in this project:/skills/preview-pdf',
    'On in this project:/skills/xlsx-sheets',
  ]);
});

test("in a project, lists the skills that are on there but couldn't be copied to install too, between the two", () => {
  // Given
  const library: SessionSkill[] = [
    { ...skill('review'), isOnInProject: false },
    { ...skill('pdf-forms'), isOnInProject: true },
    { ...skill('preview-pdf'), isOnInProject: true, isCopyMissing: true },
  ];

  // When
  const entries = SkillListEntries.of(library, '', [], ['/skills/preview-pdf', '/skills/pdf-forms']);

  // Then
  assert.deepEqual(keys(entries), [
    'heading:Recently used',
    'Recently used:/skills/preview-pdf',
    'heading:Off in this project',
    'Off in this project:/skills/review',
    'heading:Not copied to this project',
    'Not copied to this project:/skills/preview-pdf',
    'heading:On in this project',
    'On in this project:/skills/pdf-forms',
  ]);
});

test("a skill that Claude has anyway can be picked only among the session's, to uninstall it", () => {
  // Given
  const library: SessionSkill[] = [
    { ...skill('pdf-forms'), isOnInProject: true },
    { ...skill('review'), isOnInProject: true },
  ];

  // When
  const pickable = SkillListEntries.of(library, 'e', ['/skills/review'], []).filter((entry) => entry instanceof SkillListSkill && entry.isPickable(['/skills/review']));

  // Then
  assert.deepEqual(keys(pickable), ['found:/skills/review']);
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
