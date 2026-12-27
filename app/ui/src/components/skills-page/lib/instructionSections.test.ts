// Tests for how a skill's instructions are cut into sections and outlined
// (instructionSections.ts), for its details and its page. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InstructionSections } from './instructionSections.ts';

test('outline lists the ## headings in order', () => {
  // Given instructions with a title and two sections
  const instructions = '# Title\n\nIntro.\n\n## First\n\nOne.\n\n## Second\n\nTwo.\n';

  // When their outline is read
  const titles = InstructionSections.outline(instructions).map((section) => section.title);

  // Then it lists the two sections
  assert.deepEqual(titles, ['First', 'Second']);
});

test('outline leaves out a heading inside a code block', () => {
  // Given a code block holding a line that looks like a heading
  const instructions = '## Real\n\n```md\n## Not a heading\n```\n';

  // When their outline is read
  const titles = InstructionSections.outline(instructions).map((section) => section.title);

  // Then only the real heading is listed
  assert.deepEqual(titles, ['Real']);
});

test('the sections keep all of the text', () => {
  // Given instructions with text before their first heading
  const instructions = 'Before.\n\n## After\n\nText.';

  // When they're cut into sections
  const text = InstructionSections.of(instructions)
    .map((section) => section.text)
    .join('');

  // Then the text of every section, put together, is all but the headings
  assert.equal(text, 'Before.\n\n\nText.\n');
});

test('lineCount counts the lines of the instructions', () => {
  // Given three lines with a newline at the end
  const instructions = 'One\nTwo\nThree\n';

  // When they're counted
  const count = InstructionSections.lineCount(instructions);

  // Then the newline at the end adds none
  assert.equal(count, 3);
});
