import type { Token, Tokens } from 'marked';
import { PageRenderer } from './pageRenderer.ts';

// Writes the home page's body as HTML. There every list is of links to pages, each with what the page
// is for after the link, and the whole of each item can be clicked. A chevron says that it's a link.
// Under it are the links to the page's sub pages, if it has any, by their names alone.
export class HomeRenderer extends PageRenderer {
  list({ ordered, items }: Tokens.List) {
    const entries = items.map((item) => `<li>${this.entry(item)}</li>`).join('');
    return ordered ? `<ol class="start" role="list">${entries}</ol>\n` : `<ul class="topics" role="list">${entries}</ul>\n`;
  }

  private entry({ text, tokens }: Tokens.ListItem) {
    const [link, about] = this.parser.parse(tokens.filter((token) => !HomeRenderer.isList(token))).split('</a>: ');
    if (!about) throw new Error(`The home page doesn't say what this page is for, as in [Tasks](tasks.md): Write work down once. ${text}`);
    const subpages = tokens.filter(HomeRenderer.isList).map((list) => this.subpages(list));
    return `${link}${this.icons.html('chevron-right')}</a><span>${about}</span>${subpages.join('')}`;
  }

  private subpages({ items }: Tokens.List) {
    return `<ul class="subpages" role="list">${items.map(({ tokens }) => `<li>${this.parser.parse(tokens)}</li>`).join('')}</ul>`;
  }

  private static isList(token: Token): token is Tokens.List {
    return token.type === 'list';
  }
}
