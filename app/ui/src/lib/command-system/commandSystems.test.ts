// Tests for every system the command for a remote host is written for (commandSystems.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CommandSystems } from './commandSystems.ts';

test('the systems are offered Linux first, as they are called there', () => {
  // Given
  const all = CommandSystems.ALL;

  // When
  const labels = all.map(({ label }) => label);

  // Then
  assert.deepEqual(labels, ['Linux', 'macOS or Windows']);
});

test("a system is the one whose chip's value is the text", () => {
  // Given
  const text = 'desktop';

  // When
  const system = CommandSystems.of(text);

  // Then
  assert.equal(system, CommandSystems.DESKTOP);
});

test('text that is no system is Linux', () => {
  // Given
  const text = 'windows';

  // When
  const system = CommandSystems.of(text);

  // Then
  assert.equal(system, CommandSystems.LINUX);
});
