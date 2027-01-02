import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHtmlRenderer } from '@pierre/words/html';
import { ReplyImages } from './replyImages.ts';

// The images in the HTML that Words draws a reply's markdown as, each with its attributes that
// make it a button, or null for each it doesn't have.
function imagesIn(markdown: string) {
  const { html } = createHtmlRenderer({ components: ReplyImages.hooks }).render(markdown, false, false);
  return Array.from(html.matchAll(/<img [^>]*>/g), ([image]) => ({
    opens: image.includes(' data-reply-image=""'),
    role: / role="([^"]*)"/.exec(image)?.[1] ?? null,
    tabIndex: / tabindex="([^"]*)"/.exec(image)?.[1] ?? null,
    name: / aria-label="([^"]*)"/.exec(image)?.[1] ?? null,
  }));
}

test('an image in a reply is a button named for its text', () => {
  // Given
  const reply = 'Here it is:\n\n![The plan of the beds](https://example.com/plan.png)';

  // When
  const images = imagesIn(reply);

  // Then
  assert.deepEqual(images, [{ opens: true, role: 'button', tabIndex: '0', name: 'Open The plan of the beds' }]);
});

test('an image without text is a button all the same', () => {
  // Given
  const reply = '![](https://example.com/plan.png)';

  // When
  const images = imagesIn(reply);

  // Then
  assert.deepEqual(images, [{ opens: true, role: 'button', tabIndex: '0', name: 'Open image' }]);
});

test("the name of an image's button takes any text whole, as HTML", () => {
  // Given
  const reply = '![The "big" plan, <b>, & what $& costs](https://example.com/plan.png)';

  // When
  const images = imagesIn(reply);

  // Then
  assert.deepEqual(images, [{ opens: true, role: 'button', tabIndex: '0', name: 'Open The &quot;big&quot; plan, &lt;b&gt;, &amp; what $&amp; costs' }]);
});

test("an image in a link is no button, as the link's click is, and one beside it is", () => {
  // Given
  const reply = '[![In the link](https://example.com/1.png)](https://example.com) ![Beside it](https://example.com/2.png)';

  // When
  const images = imagesIn(reply);

  // Then
  assert.deepEqual(images, [
    { opens: false, role: null, tabIndex: null, name: null },
    { opens: true, role: 'button', tabIndex: '0', name: 'Open Beside it' },
  ]);
});
