// Tests for the page a design review's file holds (inlinePage.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InlinePage } from './inlinePage.ts';

// What html, a page, holds in its element of the kind tag, such as script or style, as a
// browser reads it: up to the first closing tag.
function heldBy(html: string, tag: string) {
  return new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}`, 'i').exec(html)?.[1];
}

test('names the review on the element the page is drawn in', () => {
  // Given
  const name = 'UnreadIndicatorReview';

  // When
  const html = InlinePage.html(name, '', '');

  // Then
  assert.match(html, /<div id="root" data-review="UnreadIndicatorReview">/);
});

test("holds the script whole when a string in it ends a script's element", () => {
  // Given
  const strings = ['</script>', '</SCRIPT>', '<script>', '<!--', 'a < b', '</div>'];
  const script = `return ${JSON.stringify(strings)};`;

  // When
  const html = InlinePage.html('UnreadIndicatorReview', script, '');

  // Then
  const run = new Function(heldBy(html, 'script') ?? '');
  assert.deepEqual(run(), strings);
});

test("holds the styles whole when a string in them ends a style's element", () => {
  // Given
  const styles = '.tag::before { content: "</style>"; } .after { color: inherit; }';

  // When
  const html = InlinePage.html('UnreadIndicatorReview', '', styles);

  // Then
  assert.equal(heldBy(html, 'style'), '.tag::before { content: "<\\/style>"; } .after { color: inherit; }');
});
