import type { ListedPage } from './ListedPage.ts';

// Pages that the home page lists together under one heading, such as In the app, in its order.
export interface PageGroup {
  name: string;
  pages: ListedPage[];
}
