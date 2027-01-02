import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { Page } from '../pages/page/page.ts';
import type { Pages } from '../pages/pages.ts';
import type { MovedFiles } from './MovedFiles.ts';
import { Redirect } from './redirect/redirect.ts';

// The redirects from the URLs that pages had before they moved, one for each page in a JSON file,
// app/doc/redirects.json (see MovedFiles), so that the links to them elsewhere go on working.
export class Redirects {
  private readonly file: string;
  private readonly pages: Pages;

  constructor(file: string, pages: Pages) {
    this.file = file;
    this.pages = pages;
  }

  all() {
    // The file is ours, and has nothing but such pairs.
    const moved = JSON.parse(readFileSync(this.file, 'utf8')) as MovedFiles;
    return Object.entries(moved).map(([from, to]) => this.redirect(from, to));
  }

  // Fails where a page is still at the old URL, which the redirect would take the place of, or where
  // none is at the new one.
  private redirect(from: string, to: string) {
    const page = this.pages.find(to);
    if (this.pages.find(from)) throw new Error(`${basename(this.file)} says that ${from} has moved, but it's still there.`);
    if (!page) throw new Error(`${basename(this.file)} says that ${from} has moved to ${to}, which isn't there.`);
    return new Redirect(Page.urlOf(from), page);
  }
}
