import { posix } from 'node:path';
import { Parser, TextRenderer, walkTokens } from 'marked';
import type { Token, Tokens } from 'marked';
import { MarkdownFile } from '../../markdown-file/markdownFile.ts';
import type { PageSection } from './PageSection.ts';

// One page of the documentation, as its Markdown in pages/ has it: its title, a heading; its lead,
// the paragraph after it, which says in a few words what the page is about, and is its description
// in search results too; and its body, all that follows.
export class Page {
  // The home page, which lists all the others.
  static readonly HOME = 'index.md';

  // Its file in pages/, such as guides/claude-code-over-ssh.md.
  readonly file: string;
  // Its URL, relative to the documentation's home page, such as guides/claude-code-over-ssh/.
  readonly url: string;
  readonly title: string;
  readonly lead: string;
  readonly body: Token[];
  // The sections of its body, for the links to them beside the page.
  readonly sections: PageSection[];
  // The files of the pictures of the app on it, in order, such as images/tasks.webp.
  readonly pictures: string[] = [];
  private readonly markdown: MarkdownFile;

  constructor(file: string, text: string) {
    this.file = file;
    this.url = file === Page.HOME ? '' : file.replace(/\.md$/, '/');
    this.markdown = new MarkdownFile(text);
    walkTokens(this.markdown.tokens, Page.curlQuotes);
    const [title, lead, ...body] = this.markdown.tokens.filter((token) => token.type !== 'space');
    if (title?.type !== 'heading' || title.depth !== 1) throw new Error(`${file} doesn't start with its title, as "# Title".`);
    if (lead?.type !== 'paragraph') throw new Error(`${file} has no paragraph after its title, to say what it's about.`);
    this.title = Page.plainText(title.tokens);
    this.lead = Page.plainText(lead.tokens);
    this.body = body;
    this.sections = this.body
      .filter((token): token is Tokens.Heading => token.type === 'heading' && token.depth === 2)
      .map((heading) => ({ anchor: this.anchorOf(heading), title: Page.plainText(heading.tokens) }));
    walkTokens(this.body, (token) => {
      if (token.type === 'image' && token.href.endsWith('.webp')) this.pictures.push(this.imageAt(token.href));
    });
  }

  isHome() {
    return this.file === Page.HOME;
  }

  // The anchor of one of its headings.
  anchorOf(heading: Tokens.Heading) {
    return this.markdown.anchorOf(heading) ?? '';
  }

  hasAnchor(anchor: string) {
    return this.markdown.hasAnchor(anchor);
  }

  // The file that a path in its Markdown names, relative to pages/, as its own file is.
  fileAt(path: string) {
    return posix.join(posix.dirname(this.file), path);
  }

  // The image that a path in its Markdown names, relative to the documentation's folder, such as
  // images/tasks.webp.
  imageAt(path: string) {
    return posix.join('pages', this.fileAt(path));
  }

  // The URL, as a link on this page, of something else that's published, given relative to the
  // documentation's home page: another page, an image, or with ../ one of the website's own pages.
  // Relative, so that it works wherever the documentation is served.
  urlTo(target: string) {
    const levels = this.url.split('/').length - 1;
    return '../'.repeat(levels) + target || './';
  }

  // Text without its formatting, such as a heading's for the page's title in a browser's tab.
  private static plainText(tokens: Token[] = []) {
    return new Parser().parseInline(tokens, new TextRenderer());
  }

  // Gives words the quotation marks and apostrophes that print has, where the Markdown has " and ', as
  // all that's written in the repository does. Code keeps its own, but not the words that say where
  // it runs.
  private static curlQuotes(token: Token) {
    if (token.type === 'text' && !token.tokens) token.text = Page.curled(token.text);
    if (token.type === 'code') token.lang = Page.curled(token.lang ?? '');
    if (token.type === 'image') [token.text, token.title] = [token.text, token.title ?? ''].map(Page.curled);
  }

  // Text with curled quotes. A single one is always an apostrophe.
  private static curled(text: string) {
    return text.replace(/(^|[\s([])"/g, '$1“').replaceAll('"', '”').replaceAll("'", '’');
  }
}
