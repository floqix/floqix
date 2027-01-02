import { readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { walkTokens } from 'marked';
import type { Token } from 'marked';
import type { PageGroup } from './PageGroup.ts';
import { Page } from './page/page.ts';

// Every page of the documentation, in the groups and the order that the home page, pages/index.md,
// lists them in: a group for each heading there, with the pages that the list under it links to. The
// list of pages beside each page, and its links to the one before and after it, come from this.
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
    const files = readdirSync(folder, { recursive: true, encoding: 'utf8' }).map((file) => file.replaceAll(sep, '/'));
    const unlisted = files.find((file) => file.endsWith('.md') && !this.find(file));
    if (unlisted) throw new Error(`${Page.HOME} doesn't list ${unlisted}, so no page would link to it.`);
  }

  // The absolute URL of something that's published with them, given relative to the home page, such as
  // a page's own, or with ../ of one of the website's other pages.
  static absoluteUrl(target: string) {
    return new URL(target, Pages.URL).href;
  }

  // All of them, the home page first.
  all() {
    return [this.home, ...this.listed()];
  }

  // The page that a file in pages/ holds.
  find(file: string) {
    return this.all().find((page) => page.file === file);
  }

  groupOf(page: Page) {
    return this.groups.find((group) => group.pages.includes(page));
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
    return this.groups.flatMap((group) => group.pages);
  }

  private readGroups() {
    const groups: PageGroup[] = [];
    for (const token of this.home.body) {
      if (token.type === 'heading') groups.push({ name: token.text, pages: [] });
      if (token.type === 'list') groups.at(-1)?.pages.push(...Pages.filesIn(token).map((file) => this.read(file)));
    }
    return groups.filter((group) => group.pages.length > 0);
  }

  // The pages that a list links to. A link to a section of one, or to something that isn't a page,
  // such as the guide on GitHub, lists none.
  private static filesIn(list: Token) {
    const files: string[] = [];
    walkTokens([list], (token) => {
      if (token.type === 'link' && /^[^:#]+\.md$/.test(token.href) && !token.href.startsWith('..')) files.push(token.href);
    });
    return files;
  }

  private read(file: string) {
    return new Page(file, readFileSync(join(this.folder, file), 'utf8'));
  }
}
