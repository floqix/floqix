import type { Icons } from '../icons/icons.ts';
import type { PageHistory } from '../page-history/pageHistory.ts';
import type { PageRenderer } from '../page-renderer/pageRenderer.ts';
import type { Page } from '../pages/page/page.ts';
import type { Pages } from '../pages/pages.ts';

// What a page's layout puts together: the page, the others that it links to, and what draws them.
export interface PageParts {
  page: Page;
  pages: Pages;
  history: PageHistory;
  // Where someone can edit the page on GitHub.
  editUrl: string;
  // The guide on GitHub, whose sections the search finds too.
  guideUrl: string;
  renderer: PageRenderer;
  icons: Icons;
}
