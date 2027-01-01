import { Lexer, walkTokens } from 'marked';
import type { Token, Tokens } from 'marked';
import { HeadingAnchors } from './headingAnchors.ts';

// A Markdown file, one of the documentation's pages or any other in the repository: what's in it,
// and the anchor of each of its headings, which is the one GitHub gives it, so that a link to a
// heading works there and on the published page alike.
export class MarkdownFile {
  readonly tokens: Token[];
  private readonly anchors = new Map<Token, string>();

  constructor(text: string) {
    this.tokens = new Lexer().lex(text);
    const anchors = new HeadingAnchors();
    walkTokens(this.tokens, (token) => {
      if (token.type === 'heading') this.anchors.set(token, anchors.next(token.text));
    });
  }

  anchorOf(heading: Tokens.Heading) {
    return this.anchors.get(heading);
  }

  hasAnchor(anchor: string) {
    return [...this.anchors.values()].includes(anchor);
  }
}
