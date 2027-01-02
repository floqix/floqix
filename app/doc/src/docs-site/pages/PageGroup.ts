import type { Page } from './page/page.ts';

// Pages that the home page lists together under one heading, such as How-to guides, in its order.
export interface PageGroup {
  name: string;
  pages: Page[];
}
