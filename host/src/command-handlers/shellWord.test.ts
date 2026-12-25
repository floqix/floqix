// Tests for how a word goes in a shell's command (shellWord.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ShellWord } from './shellWord.ts';

test('quotes a word only when a shell would read more in it', () => {
  // Given
  const paths = ['/home/dev/.floqix/bin/floqix', '/home/my dev/floqix', "/home/o'dev/floqix", '/home/$dev/floqix'];

  // When
  const words = paths.map(ShellWord.of);

  // Then
  assert.deepEqual(words, ['/home/dev/.floqix/bin/floqix', "'/home/my dev/floqix'", "'/home/o'\\''dev/floqix'", "'/home/$dev/floqix'"]);
});
