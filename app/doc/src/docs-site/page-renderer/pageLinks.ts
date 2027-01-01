import { join } from 'node:path';
import type { Page } from '../pages/page/page.ts';
import type { Pages } from '../pages/pages.ts';
import type { Repository } from '../repository/repository.ts';

// Where the links in a page's Markdown go once the page is published. In the repository they go from
// file to file, so that they work on GitHub too: to another page's file, or to any other file there,
// whose page on GitHub the published page links to. A link to what isn't there fails, so no page is
// published with one.
export class PageLinks {
  private readonly page: Page;
  private readonly pages: Pages;
  private readonly repository: Repository;

  constructor(page: Page, pages: Pages, repository: Repository) {
    this.page = page;
    this.pages = pages;
    this.repository = repository;
  }

  // The URL for a link that the Markdown gives as target.
  urlOf(target: string) {
    if (/^[a-z]+:/.test(target)) return target;
    const [path, anchor] = target.split('#');
    const linked = path ? this.pages.find(this.page.fileAt(path)) : this.page;
    if (!linked) return this.repository.urlOf(join(this.pages.folder, this.page.fileAt(path)), anchor);
    if (anchor && !linked.hasAnchor(anchor)) throw new Error(`${this.page.file} links to ${target}, but ${linked.file} has no such heading.`);
    const url = linked === this.page ? '' : this.page.urlTo(linked.url);
    return anchor ? `${url}#${anchor}` : url;
  }
}
