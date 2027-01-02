// Tests for the names of the keys in the hang log (pressedKey.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PressedKey } from './pressedKey.ts';

// What the browser says of a key pressed by itself, or with the modifiers given.
function press(key: string, modifiers: { ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean } = {}) {
  return { key, ctrlKey: false, metaKey: false, altKey: false, ...modifiers };
}

test('a key that types nothing goes by its name, and a shortcut by its key and modifier', () => {
  // Given
  const presses = [press('Enter'), press('ArrowUp', { ctrlKey: true }), press('F5'), press('k', { ctrlKey: true }), press('b', { metaKey: true })];

  // When
  const names = presses.map(PressedKey.nameOf);

  // Then
  assert.deepEqual(names, ['Enter', 'ArrowUp', 'F5', 'Ctrl+k', 'Meta+b']);
});

test('a key that types a character is only that', () => {
  // Given
  const presses = [press('a'), press('A'), press('7'), press('é'), press(' '), press('@', { ctrlKey: true, altKey: true })];

  // When
  const names = presses.map(PressedKey.nameOf);

  // Then
  assert.deepEqual(new Set(names), new Set(['character']));
});
