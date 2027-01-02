// Tests for how a skill's instructions are cut into sections and outlined
// (instructionSections.ts), for its page. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InstructionSections } from './instructionSections.ts';

test('outline lists the ## headings in order', () => {
  // Given
  const instructions = '# Title\n\nIntro.\n\n## First\n\nOne.\n\n## Second\n\nTwo.\n';

  // When
  const titles = InstructionSections.outline(instructions).map((section) => section.title);

  // Then
  assert.deepEqual(titles, ['First', 'Second']);
});

test('outline leaves out a heading inside a code block', () => {
  // Given
  // A line in the code block looks like a heading.
  const instructions = '## Real\n\n```md\n## Not a heading\n```\n';

  // When
  const titles = InstructionSections.outline(instructions).map((section) => section.title);

  // Then
  assert.deepEqual(titles, ['Real']);
});

test('the sections keep all of the text', () => {
  // Given
  // There's text before the first heading.
  const instructions = 'Before.\n\n## After\n\nText.';

  // When
  const text = InstructionSections.of(instructions)
    .map((section) => section.text)
    .join('');

  // Then
  // All but the heading.
  assert.equal(text, 'Before.\n\n\nText.\n');
});

test('lineCount counts the lines of the instructions', () => {
  // Given
  const instructions = 'One\nTwo\nThree\n';

  // When
  const count = InstructionSections.lineCount(instructions);

  // Then
  // The newline at the end adds none.
  assert.equal(count, 3);
});
