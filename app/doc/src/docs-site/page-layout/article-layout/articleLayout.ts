import { Html } from '../../html.ts';
import type { Page } from '../../pages/page/page.ts';
import { PageLayout } from '../pageLayout.ts';
import { StructuredData } from './structuredData.ts';

// The layout of every page but the home page: what the page says, with the links to its sections
// beside it, and after it the pages before and after, and when it was last changed.
export class ArticleLayout extends PageLayout {
  protected title() {
    return `${this.parts.page.title} · Floqix docs`;
  }

  protected metadata() {
    const { page, pages, history } = this.parts;
    return `<meta property="og:type" content="article">
<script type="application/ld+json">${StructuredData.of(page, history, pages.parentOf(page))}</script>`;
  }

  protected main() {
    const { page, renderer, icons } = this.parts;
    return `<article class="page">
<header>
<nav class="breadcrumbs" aria-label="Breadcrumbs"><a href="${this.url('')}">Docs</a>${icons.html('chevron-right')}${this.place()}</nav>
<h1>${Html.escape(page.title)}</h1>
<p class="lead">${Html.escape(page.lead)}</p>
</header>
<nav class="sections" aria-labelledby="sections">
<p id="sections">On this page</p>
<ul role="list">${page.sections.map(({ anchor, title }) => `<li><a href="#${anchor}">${Html.escape(title)}</a></li>`).join('')}</ul>
</nav>
<div class="body">
${renderer.render()}</div>
${this.footer()}
</article>`;
  }

  // What the page is listed under, for its breadcrumbs: a link to its parent, or its group's name.
  private place() {
    const { page, pages } = this.parts;
    const parent = pages.parentOf(page);
    const name = Html.escape(pages.placeOf(page));
    return parent ? `<a href="${this.url(parent.page.url)}">${name}</a>` : `<span>${name}</span>`;
  }

  private footer() {
    const { page, pages, history, editUrl } = this.parts;
    const day = new Date(history.changedOn).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    return `<footer>
<nav class="neighbours" aria-label="Previous and next page">${this.neighbour('Previous', pages.before(page))}${this.neighbour('Next', pages.after(page))}</nav>
<p class="updated"><span>Updated <time datetime="${history.changedOn}">${day}</time>${history.version ? ` for Floqix ${history.version}` : ''}</span><a href="${editUrl}">Edit this page on GitHub</a></p>
${this.about()}
</footer>`;
  }

  private neighbour(label: string, page?: Page) {
    return page ? `<a class="${label.toLowerCase()}" href="${this.url(page.url)}"><span>${label}</span>${Html.escape(page.title)}</a>` : '';
  }
}
