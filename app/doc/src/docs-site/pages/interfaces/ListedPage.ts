import type { Page } from '../page/page.ts';

// A page as the home page lists it: by a name, which can be shorter than the page's title, such as SSH
// hosts, and with its sub pages, which are listed under it.
export interface ListedPage {
  page: Page;
  name: string;
  subpages: ListedPage[];
}
