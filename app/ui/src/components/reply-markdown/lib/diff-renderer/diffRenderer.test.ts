// Tests for drawing a diff in one of Claude's replies (diffRenderer.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DiffRenderer } from './diffRenderer.ts';

// The HTML DiffRenderer draws for a diff whose text is code, or null.
function render(code: string) {
  return DiffRenderer.renderer.render({ code, language: 'diff', meta: '', isIncomplete: false });
}

// Each line in a diff's HTML, in order: its kind, its indicator and its text.
function rowsOf(html: ReturnType<typeof render>) {
  const row = /data-diff-line="(\w+)"><span data-diff-indicator="" aria-hidden="true">(.)<\/span><span data-diff-text="">([^<]*)</g;
  return [...(html ?? '').matchAll(row)].map(([, kind, indicator, text]) => [kind, indicator, text]);
}

test('a file line that git diff prints is no change', () => {
  // Given
  const lines = ['diff --git a/x b/x', 'index 1..2 100644', '--- a/x', '+++ b/x', '@@ -1,2 +1,2 @@', ' same', '-old', '+new'];

  // When
  const kinds = DiffRenderer.diffLineKinds(lines).map((kind) => kind.name);

  // Then
  assert.deepEqual(kinds, ['context', 'context', 'context', 'context', 'context', 'context', 'remove', 'add']);
});

test('a removed line that starts with -- is still a change', () => {
  // Given
  const lines = ['--- not a file', '+++ not a file either', ' same'];

  // When
  const kinds = DiffRenderer.diffLineKinds(lines).map((kind) => kind.name);

  // Then
  assert.deepEqual(kinds, ['remove', 'add', 'context']);
});

test("a diff's text is escaped", () => {
  // Given
  const code = '+<img src=x onerror="alert(1)"> & more\n';

  // When
  const html = render(code);

  // Then
  assert.ok(html?.includes('&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; more'));
});

test("a diff's text puts no tag of its own in the page", () => {
  // Given
  const code = '+<img src=x onerror="alert(1)"> & more\n';

  // When
  const html = render(code);

  // Then
  assert.equal(html?.includes('<img'), false);
});

test('each line gets its indicator, and an unchanged line loses its leading space', () => {
  // Given
  const code = ' kept\n-gone\n+new\n';

  // When
  const html = render(code);

  // Then
  assert.deepEqual(rowsOf(html), [
    ['context', ' ', 'kept'],
    ['remove', '-', 'gone'],
    ['add', '+', 'new'],
  ]);
});

test('an empty diff is left to Words', () => {
  // Given
  const code = '\n';

  // When
  const html = render(code);

  // Then
  assert.equal(html, null);
});
