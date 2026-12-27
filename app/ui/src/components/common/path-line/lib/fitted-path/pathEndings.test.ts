// Tests for shortening a path from its start (pathEndings.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PathEndings } from './pathEndings.ts';

// What there's room for: an ending of no more characters than these.
function room(characters: number) {
  return (ending: string) => ending.length <= characters;
}

test('a path that fits shows whole', () => {
  // Given
  const path = 'C:\\Users\\you\\code\\web-shop';

  // When
  const shown = PathEndings.longest(path, room(path.length));

  // Then
  assert.equal(shown, path);
});

test('one too long loses as many folders from its start as it has to', () => {
  // Given
  const paths = ['C:\\Users\\you\\code\\web-shop', '/home/you/code/web-shop'];

  // When
  const shown = paths.map((path) => PathEndings.longest(path, room(19)));

  // Then
  assert.deepEqual(shown, ['…\\you\\code\\web-shop', '…/you/code/web-shop']);
});

test('a file loses its folders before any of its name', () => {
  // Given
  const path = 'apps/web/src/components/RecipeCard.tsx';

  // When
  const shown = PathEndings.longest(path, room(16));

  // Then
  assert.equal(shown, '…/RecipeCard.tsx');
});

test('one whose last folder is too long by itself is left with that folder', () => {
  // Given
  const path = '/home/you/customer-support-analytics-dashboard';

  // When
  const shown = PathEndings.longest(path, room(12));

  // Then
  assert.equal(shown, '…/customer-support-analytics-dashboard');
});

test('a separator at either end of a path is no folder to shorten it to', () => {
  // Given
  const paths = ['/', 'C:\\', '/workspace', '/home/you/'];

  // When
  const shown = paths.map((path) => PathEndings.longest(path, () => false));

  // Then
  assert.deepEqual(shown, ['/', 'C:\\', '/workspace', '…/you/']);
});
