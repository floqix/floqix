import { Html } from '../html.ts';
import type { ListedPage } from '../pages/interfaces/ListedPage.ts';
import { Pages } from '../pages/pages.ts';
import { Repository } from '../repository.ts';
import type { PageParts } from './PageParts.ts';

// A whole HTML page: what every page of the documentation has around what it says, which is the
// header, with the search, and the list of all the pages. The home page and the others differ in
// what goes between those, and in what they tell search engines.
export abstract class PageLayout {
  protected readonly parts: PageParts;

  constructor(parts: PageParts) {
    this.parts = parts;
  }

  html() {
    return `<!doctype html>
<html lang="en">
<head>
${this.head()}
</head>
<body>
<a class="skip" href="#content">Skip to the page</a>
${this.header()}
<div class="shell">
${this.pageList()}
<main id="content" tabindex="-1">
${this.main()}
</main>
</div>
</body>
</html>
`;
  }

  // What the page says.
  protected abstract main(): string;

  // Its title in a browser's tab and in search results.
  protected abstract title(): string;

  // More for its head, such as what it is to a search engine.
  protected abstract metadata(): string;

  // A link to something that's published, given relative to the documentation's home page.
  protected url(target: string) {
    return this.parts.page.urlTo(target);
  }

  // What each page's footer says last: that the app is in early development, and whose names these are.
  protected about() {
    return `<p>Floqix is in early development. If something doesn’t work as it should, please <a href="${Repository.REPORT}">open an issue</a>.</p>
<p>Floqix is an independent project, not made or endorsed by Anthropic. Claude and Claude Code are trademarks of Anthropic. Docker is a trademark or registered trademark of Docker, Inc. in the United States and/or other countries.</p>`;
  }

  private head() {
    const { page } = this.parts;
    const title = Html.escape(this.title());
    const description = Html.escape(page.lead);
    // The theme that someone chose applies before anything is drawn, as the other would flash.
    return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${Pages.absoluteUrl(page.url)}">
<meta name="robots" content="max-image-preview:large">
<meta name="color-scheme" content="light dark">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${Pages.absoluteUrl(page.url)}">
<meta property="og:site_name" content="Floqix">
<meta property="og:image" content="${Pages.absoluteUrl('../social.png')}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${this.url('../favicon.ico')}" sizes="32x32">
<link rel="icon" href="${this.url('../favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${this.url('../apple-touch-icon.png')}">
<link rel="preload" href="${this.url('assets/geist.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${this.url('assets/docs.css')}">
<script>try { document.documentElement.dataset.theme = localStorage.getItem('docs-theme') ?? ''; } catch {}</script>
<script type="module" src="${this.url('assets/docs.js')}"></script>
${this.metadata()}`;
  }

  private header() {
    const { icons, guideUrl } = this.parts;
    return `<header class="header">
<button class="menu" type="button" popovertarget="pages" aria-label="All pages">${icons.html('menu')}${icons.html('x')}</button>
<a class="brand" href="${this.url('')}">${icons.logo()}Floqix <span>Docs</span></a>
<div class="search" role="search" data-index="${this.url('search.json')}" data-guide="${guideUrl}">
<label>${icons.html('search')}<input type="search" placeholder="Search the docs" aria-label="Search the docs" autocomplete="off" spellcheck="false"><kbd>Ctrl K</kbd></label>
</div>
<div class="header-end"><nav class="links" aria-label="Floqix">${this.links()}</nav>${this.themeSwitch()}</div>
</header>`;
  }

  // The links to the rest of Floqix, which are in the header, or on a narrow screen in the list.
  private links() {
    return `<a href="${this.url('../#download')}">Download</a><a href="${this.url('../releases/')}">Release notes</a><a href="${Repository.URL}">GitHub</a>`;
  }

  private themeSwitch() {
    const { icons } = this.parts;
    return `<button class="theme" type="button" aria-label="Dark theme" aria-pressed="false">${icons.html('moon')}${icons.html('sun')}</button>`;
  }

  // Every page, in its group, with its sub pages under it. On a narrow screen it's a popover, which the
  // header's menu button opens with no script.
  private pageList() {
    const groups = this.parts.pages.groups.map(({ name, pages }, position) => {
      const items = pages.map((listed) => this.pageItem(listed));
      return `<p id="group-${position}">${Html.escape(name)}</p>\n<ul role="list" aria-labelledby="group-${position}">${items.join('')}</ul>`;
    });
    return `<nav class="pages" id="pages" aria-label="Docs" popover>
${groups.join('\n')}
<div class="pages-more">${this.links()}${this.themeSwitch()}</div>
</nav>`;
  }

  private pageItem({ page, name, subpages }: ListedPage): string {
    const link = `<a href="${this.url(page.url)}"${page === this.parts.page ? ' aria-current="page"' : ''}>${Html.escape(name)}</a>`;
    const list = subpages.length > 0 ? `<ul role="list">${subpages.map((subpage) => this.pageItem(subpage)).join('')}</ul>` : '';
    return `<li>${link}${list}</li>`;
  }
}
