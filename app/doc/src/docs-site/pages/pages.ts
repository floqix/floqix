import { readdirSync, readFileSync } from 'node:fs';
import { join, posix, sep } from 'node:path';
import { walkTokens } from 'marked';
import type { Token, Tokens } from 'marked';
import { MarkdownFile } from '../markdown-file/markdownFile.ts';
import type { ListedPage } from './interfaces/ListedPage.ts';
import type { PageGroup } from './interfaces/PageGroup.ts';
import { Page } from './page/page.ts';

// Every page of the documentation, in the groups and the order that the home page, pages/index.md,
// lists them in: a group for each heading there, with the pages that the list under it links to, and
// under each of those its sub pages, which a list inside its item links to. The list of pages beside
// each page, and its links to the one before and after it, come from this.
export class Pages {
  // Where they're published.
  static readonly URL = 'https://floqix.com/docs/';

  // The folder their files are in, pages/.
  readonly folder: string;
  readonly home: Page;
  readonly groups: PageGroup[];

  constructor(folder: string) {
    this.folder = folder;
    this.home = this.read(Page.HOME);
    this.groups = this.readGroups();
    for (const { pages } of this.groups) Pages.checkFolders(pages, '.');
    const files = readdirSync(folder, { recursive: true, encoding: 'utf8' }).map((file) => file.replaceAll(sep, '/'));
    const unlisted = files.find((file) => file.endsWith('.md') && !this.find(file));
    if (unlisted) throw new Error(`${Page.HOME} doesn't list ${unlisted}, so no page would link to it.`);
  }

  // The absolute URL of something that's published with them, given relative to the home page, such as
  // a page's own, or with ../ of one of the website's other pages.
  static absoluteUrl(target: string) {
    return new URL(target, Pages.URL).href;
  }

  // All of them, the home page first, and each before its sub pages.
  all() {
    return [this.home, ...this.listed()];
  }

  // The page that a file in pages/ holds.
  find(file: string) {
    return this.all().find((page) => page.file === file);
  }

  // The page that a sub page is listed under, as the home page lists it. Any other page has none.
  parentOf(page: Page) {
    return this.topLevel().find(({ subpages }) => subpages.some((subpage) => subpage.page === page));
  }

  // The name of what a page is listed under: for a sub page its parent, and for any other its group.
  placeOf(page: Page) {
    const group = this.groups.find(({ pages }) => pages.some((listed) => listed.page === page));
    return this.parentOf(page)?.name ?? group?.name ?? '';
  }

  // The page that the home page lists before one, which the first has none of.
  before(page: Page) {
    const position = this.listed().indexOf(page);
    return this.listed().find((_, other) => other === position - 1);
  }

  // The page that the home page lists after one, which the last has none of.
  after(page: Page) {
    const position = this.listed().indexOf(page);
    return this.listed().find((_, other) => other === position + 1);
  }

  private listed() {
    return this.topLevel().flatMap(({ page, subpages }) => [page, ...subpages.map((subpage) => subpage.page)]);
  }

  private topLevel() {
    return this.groups.flatMap((group) => group.pages);
  }

  private readGroups() {
    const groups: PageGroup[] = [];
    for (const token of this.home.body) {
      if (token.type === 'heading') groups.push({ name: token.text, pages: [] });
      if (Pages.isList(token)) groups.at(-1)?.pages.push(...this.listedIn(token));
    }
    return groups.filter((group) => group.pages.length > 0);
  }

  // The pages that a list links to, one for each item, with those that a list inside the item links to
  // as its sub pages.
  private listedIn(list: Tokens.List): ListedPage[] {
    return list.items.flatMap(({ tokens }) => {
      const link = Pages.linkIn(tokens.filter((token) => !Pages.isList(token)));
      if (!link) return [];
      const subpages = tokens.filter(Pages.isList).flatMap((sublist) => this.listedIn(sublist));
      return [{ page: this.read(link.href), name: MarkdownFile.textOf(link.tokens), subpages }];
    });
  }

  private read(file: string) {
    return new Page(file, readFileSync(join(this.folder, file), 'utf8'));
  }

  // The first link to a page in an item of a list. One to a section of a page, or to something that
  // isn't a page, such as another file in the repository, is none.
  private static linkIn(tokens: Token[]) {
    const links: Tokens.Link[] = [];
    walkTokens(tokens, (token) => {
      if (Pages.isLink(token) && /^[^:#]+\.md$/.test(token.href) && !token.href.startsWith('..')) links.push(token);
    });
    return links.at(0);
  }

  // Fails on a page whose file isn't in the folder that its place in the list asks for, so that its URL
  // has the same place: a sub page's is named after its parent, such as hosts/ for hosts.md, and any
  // other page's is pages/ itself.
  private static checkFolders(listed: ListedPage[], folder: string) {
    for (const { page, subpages } of listed) {
      if (posix.dirname(page.file) !== folder) throw new Error(`${page.file} belongs in ${posix.join('pages', folder)}/, going by where ${Page.HOME} lists it.`);
      Pages.checkFolders(subpages, page.file.replace(/\.md$/, ''));
    }
  }

  private static isList(token: Token): token is Tokens.List {
    return token.type === 'list';
  }

  private static isLink(token: Token): token is Tokens.Link {
    return token.type === 'link';
  }
}
