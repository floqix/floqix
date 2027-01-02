import type { SearchEntry } from '../browser/search-box/search-index/interfaces/SearchEntry.ts';
import { Html } from './html.ts';
import type { Page } from './pages/page/page.ts';

// A page as the search finds it: the page itself, then each of its headings with what's under it, so
// that someone who searches for a step or a setting gets to its place on the page.
export class SearchablePage {
  private readonly page: Page;
  // What the page is listed under, such as Hosts.
  private readonly place: string;
  private readonly html: string;

  // html is the page's body.
  constructor(page: Page, place: string, html: string) {
    this.page = page;
    this.place = place;
    this.html = html;
  }

  entries(): SearchEntry[] {
    const { title, lead, url } = this.page;
    // The line break before it all makes what comes before the first heading the first part, even when
    // that's nothing.
    const [intro, ...sections] = `\n${this.html}`.split(/(?=<h[23] id=)/);
    return [
      { title, place: this.place, url, text: `${lead} ${Html.text(intro)}`.trim() },
      ...sections.map((section) => {
        const [, anchor, heading, content] = /^<h[23] id="([^"]*)">(.*?)<\/h[23]>([\s\S]*)$/.exec(section) ?? [];
        return { title: Html.text(heading), place: title, url: `${url}#${anchor}`, text: Html.text(content) };
      }),
    ];
  }
}
