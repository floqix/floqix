import { Lexer, Parser, TextRenderer, walkTokens } from 'marked';
import type { Token } from 'marked';
import { HeadingAnchors } from './headingAnchors.ts';

// A Markdown file, one of the documentation's pages or any other in the repository: what's in it,
// with the quotation marks and apostrophes that print has, and the anchor of each of its headings,
// which is the one GitHub gives it, so that a link to a heading works there and on the published page
// alike.
export class MarkdownFile {
  readonly tokens: Token[];
  private readonly anchors = new Map<Token, string>();

  constructor(text: string) {
    this.tokens = new Lexer().lex(text);
    const anchors = new HeadingAnchors();
    walkTokens(this.tokens, (token) => {
      if (token.type === 'heading') this.anchors.set(token, anchors.next(token.text));
      MarkdownFile.curlQuotes(token);
    });
  }

  // What tokens have before their first heading, then each heading with what's under it.
  static sectionsOf(tokens: Token[]) {
    const sections: Token[][] = [[]];
    for (const token of tokens) {
      if (token.type === 'heading') sections.push([]);
      sections.at(-1)?.push(token);
    }
    return sections;
  }

  // Words without their formatting, such as a heading's for the page's title in a browser's tab.
  static textOf(tokens: Token[] = []) {
    return new Parser().parseInline(tokens, new TextRenderer());
  }

  anchorOf(heading: Token) {
    return this.anchors.get(heading);
  }

  hasAnchor(anchor: string) {
    return [...this.anchors.values()].includes(anchor);
  }

  // Gives words the quotation marks and apostrophes that print has, where the Markdown has " and ', as
  // all that's written in the repository does. Code keeps its own, but not the words that say where
  // it runs.
  private static curlQuotes(token: Token) {
    if (token.type === 'text' && !token.tokens) token.text = MarkdownFile.curled(token.text);
    if (token.type === 'code') token.lang = MarkdownFile.curled(token.lang ?? '');
    if (token.type === 'image') [token.text, token.title] = [token.text, token.title ?? ''].map(MarkdownFile.curled);
  }

  // Text with curled quotes. A single one is always an apostrophe.
  private static curled(text: string) {
    return text.replace(/(^|[\s([])"/g, '$1“').replaceAll('"', '”').replaceAll("'", '’');
  }
}
