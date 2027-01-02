import type { Components } from '@pierre/words/react';

// The images in one of Claude's replies, which Words draws (see ReplyMarkdown), each a button
// that opens it large. One in a link is no button, as a click on it follows the link.
export class ReplyImages {
  // What makes an image a button, in its HTML (see asButton).
  private static readonly BUTTON = / data-reply-image="" role="button" tabindex="0" aria-label="[^"]*"/g;

  // Words' hooks that make the images buttons. Each takes and returns HTML, and a link's comes
  // after those of the images in it, so it makes them plain images again.
  static readonly hooks: Components = {
    img: (html) => ReplyImages.asButton(html),
    a: (html) => html.replace(ReplyImages.BUTTON, ''),
  };

  // The HTML of an image (html) as a button named for the image's text. The image itself is the
  // button, rather than in one, so that it's laid out as it would be without: one without a size
  // of its own, as an SVG can be, would be 0px wide in a button, which is as wide as what's in
  // it. Words has escaped the text as an attribute's, as it is here too.
  private static asButton(html: string) {
    const text = / alt="([^"]+)"/.exec(html)?.[1] ?? 'image';
    return html.replace('<img', (tag) => `${tag} data-reply-image="" role="button" tabindex="0" aria-label="Open ${text}"`);
  }
}
