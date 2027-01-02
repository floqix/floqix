import type { Tokens } from 'marked';
import { PageRenderer } from './pageRenderer.ts';

// Writes the home page's body as HTML. There every list is of links to pages, some with what the page
// is for after the link, and the whole of each item can be clicked. A chevron says that it's a link.
export class HomeRenderer extends PageRenderer {
  list({ ordered, items }: Tokens.List) {
    const entries = items.map(({ tokens }) => {
      const [link, about] = this.parser.parse(tokens).split('</a>: ');
      const chevron = this.icons.html('chevron-right');
      return about ? `<li>${link}${chevron}</a><span>${about}</span></li>` : `<li>${link}${chevron}</li>`;
    });
    if (ordered) return `<ol class="start" role="list">${entries.join('')}</ol>\n`;
    const named = entries.some((entry) => entry.includes('<span>'));
    return `<ul class="${named ? 'topics' : 'titles'}" role="list">${entries.join('')}</ul>\n`;
  }
}
