import type { PageHistory } from '../page-history/pageHistory.ts';
import type { Page } from '../pages/page/page.ts';
import { Pages } from '../pages/pages.ts';

// What a page is, in the schema.org vocabulary that search engines read: an article about Floqix,
// with the day it last changed, which is the one the page itself shows, and its place under the
// documentation's home page. It's an Article, which Google says it reads, and not the narrower
// TechArticle, which it doesn't name.
export class StructuredData {
  static of(page: Page, history: PageHistory) {
    const floqix = { '@type': 'Organization', name: 'Floqix', url: Pages.absoluteUrl('../') };
    const article = {
      '@type': 'Article',
      headline: page.title,
      description: page.lead,
      url: Pages.absoluteUrl(page.url),
      image: page.pictures.slice(0, 1).map(Pages.absoluteUrl),
      dateModified: history.changedOn,
      author: floqix,
      publisher: floqix,
    };
    const breadcrumbs = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Docs', item: Pages.absoluteUrl('') },
        { '@type': 'ListItem', position: 2, name: page.title },
      ],
    };
    // As \u003c, a < in the text can't end the script element that holds this.
    return JSON.stringify({ '@context': 'https://schema.org', '@graph': [article, breadcrumbs] }).replaceAll('<', '\\u003c');
  }
}
