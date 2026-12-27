// Tests for several messages as one (joinedMessages.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SentFile } from '../../../lib/interfaces/SentFile.ts';
import { JoinedMessages } from './joinedMessages.ts';

function file(name: string): SentFile {
  return { name, size: 1, path: `C:\\files\\${name}` };
}

test('messages go as one, their texts with a blank line between, and all their files', () => {
  // Given
  const messages = [{ text: 'Fix the test', files: [file('error.png')] }, { text: 'Then the build' }, { text: 'And the notes', files: [file('notes.txt')] }];

  // When
  const joined = JoinedMessages.of(messages);

  // Then
  assert.deepEqual(joined, { text: 'Fix the test\n\nThen the build\n\nAnd the notes', files: [file('error.png'), file('notes.txt')] });
});

test('a message with files and no text adds its files and no empty lines', () => {
  // Given
  const messages = [{ text: 'Look at these' }, { text: '', files: [file('one.png')] }, { text: 'Thanks' }];

  // When
  const joined = JoinedMessages.of(messages);

  // Then
  assert.deepEqual(joined, { text: 'Look at these\n\nThanks', files: [file('one.png')] });
});
