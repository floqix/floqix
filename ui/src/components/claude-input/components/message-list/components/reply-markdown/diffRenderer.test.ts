// Tests for drawing a diff in one of Claude's replies (diffRenderer.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DiffRenderer } from './diffRenderer.ts';

test('a file line that git diff prints is no change', () => {
  const lines = ['diff --git a/x b/x', 'index 1..2 100644', '--- a/x', '+++ b/x', '@@ -1,2 +1,2 @@', ' same', '-old', '+new'];
  assert.deepEqual(DiffRenderer.diffLineKinds(lines), ['context', 'context', 'context', 'context', 'context', 'context', 'remove', 'add']);
});

test('a removed line that starts with -- is still a change', () => {
  assert.deepEqual(DiffRenderer.diffLineKinds(['--- not a file', '+++ not a file either', ' same']), ['remove', 'add', 'context']);
});

test("a diff's text is escaped", () => {
  const html = DiffRenderer.renderer.render({ code: '+<img src=x onerror="alert(1)"> & more\n', language: 'diff', meta: '', isIncomplete: false });
  assert.ok(html);
  assert.ok(!html.includes('<img'));
  assert.ok(html.includes('&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; more'));
});

test('each line gets its mark, and an unchanged line loses its leading space', () => {
  const html = DiffRenderer.renderer.render({ code: ' kept\n-gone\n+new\n', language: 'diff', meta: '', isIncomplete: false });
  assert.ok(html);
  assert.match(html, /data-diff-line="context"><span data-diff-mark="" aria-hidden="true"> <\/span><span data-diff-text="">kept</);
  assert.match(html, /data-diff-line="remove"><span data-diff-mark="" aria-hidden="true">-<\/span><span data-diff-text="">gone</);
  assert.match(html, /data-diff-line="add"><span data-diff-mark="" aria-hidden="true">\+<\/span><span data-diff-text="">new</);
});

test('an empty diff is left to Words', () => {
  assert.equal(DiffRenderer.renderer.render({ code: '\n', language: 'diff', meta: '', isIncomplete: false }), null);
});
