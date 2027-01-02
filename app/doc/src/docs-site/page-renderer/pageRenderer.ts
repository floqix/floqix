import { Parser, Renderer } from 'marked';
import type { Token, Tokens } from 'marked';
import { Html } from '../html/html.ts';
import type { Icons } from '../icons/icons.ts';
import type { Page } from '../pages/page/page.ts';
import type { Pages } from '../pages/pages.ts';
import type { Repository } from '../repository/repository.ts';
import { PageLinks } from './pageLinks.ts';
import { Picture } from './picture/picture.ts';

// Writes a page's body as HTML: what each piece of its Markdown becomes. Most are what Markdown
// always makes of them. A few that the pages are built from look like what they're for, and each is
// plain Markdown that GitHub shows well too ("Writing a page" in app/doc/CLAUDE.md lists them).
export class PageRenderer extends Renderer {
  private readonly page: Page;
  private readonly links: PageLinks;
  protected readonly icons: Icons;
  // The documentation's folder, which has the pictures.
  private readonly folder: string;

  constructor(page: Page, pages: Pages, repository: Repository, icons: Icons, folder: string) {
    super();
    this.page = page;
    this.links = new PageLinks(page, pages, repository);
    this.icons = icons;
    this.folder = folder;
  }

  // The HTML of the page's body, or of the part of it that's given.
  render(tokens = this.page.body) {
    return new Parser({ renderer: this }).parse(tokens);
  }

  // A heading links to itself, for someone to copy the URL of what's under it.
  heading(heading: Tokens.Heading) {
    const { depth, tokens } = heading;
    const anchor = this.page.anchorOf(heading);
    return `<h${depth} id="${anchor}"><a href="#${anchor}">${this.line(tokens)}</a></h${depth}>\n`;
  }

  // A picture on a line of its own gets the panel that every picture of the app has, with its title,
  // if it has one, as the caption.
  paragraph({ tokens }: Tokens.Paragraph) {
    const [first] = tokens;
    return tokens.length === 1 && first.type === 'image' ? this.line(tokens) : `<p>${this.line(tokens)}</p>\n`;
  }

  // The steps of something to do, where each item starts with a heading; what someone needs first,
  // where each has a checkbox; or any other list.
  list(list: Tokens.List) {
    if (list.ordered && list.items.every((item) => item.tokens[0]?.type === 'heading')) return this.steps(list.items);
    if (list.items.every((item) => item.task)) return this.needs(list.items);
    return super.list(list);
  }

  private steps(items: Tokens.ListItem[]) {
    return `<ol class="steps" role="list">${items.map((item) => `<li>${this.parser.parse(item.tokens)}</li>`).join('')}</ol>\n`;
  }

  private needs(items: Tokens.ListItem[]) {
    const check = this.icons.html('check');
    return `<ul class="needs" role="list">${items.map((item) => `<li>${check}<span>${this.parser.parse(item.tokens)}</span></li>`).join('')}</ul>\n`;
  }

  // The checkbox of what someone needs is the check that needs() draws.
  checkbox() {
    return '';
  }

  // Names and what each means, where the first of two columns has nothing but names, or any other
  // table, such as one of settings with their choices.
  table(table: Tokens.Table) {
    return table.header.length === 2 && table.rows.every(([name]) => PageRenderer.isName(name)) ? this.names(table) : this.settings(table);
  }

  private static isName({ tokens }: Tokens.TableCell) {
    return tokens.every((token) => token.type === 'strong' || token.type === 'image' || !token.raw.trim());
  }

  private names({ rows }: Tokens.Table) {
    const entries = rows.map(([name, meaning]) => `<div><dt>${this.line(name.tokens)}</dt><dd>${this.line(meaning.tokens)}</dd></div>`);
    const haveIcons = rows.every(([name]) => name.tokens[0]?.type === 'image');
    return `<dl class="names${haveIcons ? ' with-icons' : ''}">${entries.join('')}</dl>\n`;
  }

  // On a narrow screen each row is a block of its own, where the stylesheet puts a cell's column
  // header, its data-column, before it.
  private settings({ header, rows }: Tokens.Table) {
    const head = header.map(({ tokens }) => `<th scope="col">${this.line(tokens)}</th>`).join('');
    const cell = ({ tokens }: Tokens.TableCell, column: number) =>
      column === 0 ? `<th scope="row">${this.setting(tokens)}</th>` : `<td data-column="${Html.escape(header[column].text)}">${this.line(tokens)}</td>`;
    const body = rows.map((cells) => `<tr>${cells.map(cell).join('')}</tr>`).join('');
    return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>\n`;
  }

  // A setting's name and what it does, then where it is, in small print. In the Markdown that last is
  // in italics, which GitHub shows too, as it leaves out <small>.
  private setting(tokens: Token[]) {
    const where = tokens.at(-1);
    if (where?.type !== 'em') return this.line(tokens);
    return `${this.line(tokens.slice(0, -1))}<small>${this.line(where.tokens ?? [])}</small>`;
  }

  // Commands to copy. What's after the language says where they run, such as "sh On the server". Those
  // with something to fill in, such as <pairing code>, have no Copy, as they wouldn't run as they are.
  code({ text, lang = '' }: Tokens.Code) {
    const where = lang.replace(/^\S+\s*/, '') || 'Terminal';
    const copy = /<\w[^<>]*>/.test(text) ? '' : '<button class="copy" type="button">Copy</button>';
    return `<div class="code"><div class="code-head"><span>${Html.escape(where)}</span>${copy}</div><pre><code>${PageRenderer.command(text)}</code></pre></div>\n`;
  }

  // A command in a sentence, or a path or a file's name there.
  codespan({ text }: Tokens.Codespan) {
    return `<code>${PageRenderer.command(text)}</code>`;
  }

  // Each word of a command stays on one line, such as --web or disable-linger, as a browser would
  // break it after a hyphen, which then reads as two words.
  private static command(text: string) {
    return Html.escape(text).replace(/\S*-\S+/g, '<span>$&</span>');
  }

  // A note or a warning, which Markdown has as a quote that starts with [!NOTE] or [!WARNING].
  blockquote({ text, tokens }: Tokens.Blockquote) {
    const html = this.parser.parse(tokens).replace(/\[!(?:NOTE|WARNING)\]\s*/, '');
    if (text.startsWith('[!NOTE]')) return `<div class="note" role="note">${this.icons.html('info', 'Note')}<div>${html}</div></div>\n`;
    if (text.startsWith('[!WARNING]')) return `<div class="note warning" role="note">${this.icons.html('warning', 'Warning')}<div>${html}</div></div>\n`;
    throw new Error(`${this.page.file} has a quote that starts with neither [!NOTE] nor [!WARNING]: ${text}`);
  }

  link({ href, tokens }: Tokens.Link) {
    return `<a href="${Html.escape(this.links.urlOf(href))}">${this.line(tokens)}</a>`;
  }

  // An icon, for an SVG file, or else a picture of the app.
  image({ href, text, title }: Tokens.Image) {
    const file = this.page.imageAt(href);
    if (file.endsWith('.svg')) return this.icons.html(file.replace(/^icons\/|\.svg$/g, ''), text);
    if (!text) throw new Error(`${this.page.file} doesn't say what its picture ${file} shows, as in ![What it shows](${href}).`);
    return this.figure(new Picture(this.folder, file), text, title ?? '');
  }

  private figure({ file, width, height, narrow }: Picture, alt: string, caption: string) {
    const loading = file === this.page.pictures[0] ? '' : ' loading="lazy"';
    const image = `<img src="${this.page.urlTo(file)}" alt="${Html.escape(alt)}" width="${width}" height="${height}"${loading}>`;
    const source = narrow ? `<source media="(max-width: 37.5rem)" srcset="${this.page.urlTo(narrow.file)}" width="${narrow.width}" height="${narrow.height}">` : '';
    return `<figure><picture>${source}${image}</picture>${caption ? `<figcaption>${Html.escape(caption)}</figcaption>` : ''}</figure>\n`;
  }

  protected line(tokens: Token[]) {
    return this.parser.parseInline(tokens);
  }
}
