import type { Token } from 'marked';
import { Html } from '../html/html.ts';
import { PageLayout } from './pageLayout.ts';

// The home page's layout: its title and lead beside a picture of the app, then each of its sections,
// which list the other pages. The first, what to start with, has the whole width. Under it, those that
// say what each page is for are on the left, and those with only the pages' titles on the right.
export class HomeLayout extends PageLayout {
  protected title() {
    return `${this.parts.page.title} · Desktop app for Claude Code`;
  }

  protected metadata() {
    return '<meta property="og:type" content="website">';
  }

  protected main() {
    const { page, renderer } = this.parts;
    const [picture, start, ...rest] = HomeLayout.sections(page.body);
    return `<div class="home">
<div class="hero">
<div>
<h1>${Html.escape(page.title)}</h1>
<p class="lead">${Html.escape(page.lead)}</p>
</div>
${renderer.render(picture)}</div>
<section>${renderer.render(start)}</section>
<div class="columns">
<div>${this.sectionsHtml(rest.filter(HomeLayout.saysWhatEachIsFor))}</div>
<div>${this.sectionsHtml(rest.filter((section) => !HomeLayout.saysWhatEachIsFor(section)))}</div>
</div>
<footer>
${this.about()}
</footer>
</div>`;
  }

  private sectionsHtml(sections: Token[][]) {
    return sections.map((section) => `<section>${this.parts.renderer.render(section)}</section>`).join('\n');
  }

  // What the page has before its first heading, then each heading with what's under it.
  private static sections(tokens: Token[]) {
    const sections: Token[][] = [[]];
    for (const token of tokens) {
      if (token.type === 'heading') sections.push([]);
      sections.at(-1)?.push(token);
    }
    return sections;
  }

  private static saysWhatEachIsFor(section: Token[]) {
    return section.some((token) => token.type === 'list' && token.raw.includes('): '));
  }
}
