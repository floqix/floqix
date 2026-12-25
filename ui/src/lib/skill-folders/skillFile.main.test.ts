// Tests for reading what a SKILL.md says (skillFile.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SkillFile } from './skillFile.main.ts';

test('reads the name, description and instructions of a SKILL.md', () => {
  // Given
  const text = '---\nname: deploy-preview\ndescription: Builds the site.\n---\n\n# Deploy\n\nRun it.\n';

  // When
  const file = SkillFile.parse(text);

  // Then
  const expected = { name: 'deploy-preview', description: 'Builds the site.', instructions: '# Deploy\n\nRun it.' };
  assert.deepEqual(file, expected);
});

test('reads a SKILL.md with Windows line endings and a byte order mark', () => {
  // Given
  const text = '﻿---\r\nname: pdf\r\ndescription: Reads PDFs.\r\n---\r\nBody\r\n';

  // When
  const file = SkillFile.parse(text);

  // Then
  const expected = { name: 'pdf', description: 'Reads PDFs.', instructions: 'Body' };
  assert.deepEqual(file, expected);
});

test('takes a description with a colon in it whole', () => {
  // Given
  const text = '---\ndescription: Use when: the user asks\n---\n';

  // When
  const file = SkillFile.parse(text);

  // Then
  assert.equal(file.description, 'Use when: the user asks');
});

test('joins a plain description that goes on over indented lines', () => {
  // Given
  const text = '---\ndescription: Reads PDFs,\n  fills forms\n  and merges them.\nname: pdf\n---\n';

  // When
  const file = SkillFile.parse(text);

  // Then
  const expected = { name: 'pdf', description: 'Reads PDFs, fills forms and merges them.', instructions: '' };
  assert.deepEqual(file, expected);
});

test('undoes the quotes and escapes of quoted values', () => {
  // Given
  const texts = ['---\ndescription: "Say \\"hi\\" \\\\ bye"\n---\n', "---\ndescription: 'It''s here: now'\n---\n"];

  // When
  const descriptions = texts.map((text) => SkillFile.parse(text).description);

  // Then
  assert.deepEqual(descriptions, ['Say "hi" \\ bye', "It's here: now"]);
});

test('keeps the lines of a | block', () => {
  // Given
  const text = '---\ndescription: |\n  First line.\n  Second line.\nname: a\n---\n';

  // When
  const file = SkillFile.parse(text);

  // Then
  assert.equal(file.description, 'First line.\nSecond line.');
});

test('joins the lines of a > block', () => {
  // Given
  const text = '---\ndescription: >-\n  One\n  sentence.\n\n  Another.\n---\n';

  // When
  const file = SkillFile.parse(text);

  // Then
  assert.equal(file.description, 'One sentence.\nAnother.');
});

test('takes a file with no frontmatter as all instructions', () => {
  // Given
  const texts = ['# Just text\n', '---\nname: never closed\n'];

  // When
  const files = texts.map((text) => SkillFile.parse(text));

  // Then
  assert.deepEqual(files, [{ instructions: '# Just text' }, { instructions: '---\nname: never closed' }]);
});
