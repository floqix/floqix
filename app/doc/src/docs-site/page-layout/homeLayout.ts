import { Html } from '../html.ts';
import { MarkdownFile } from '../markdown-file/markdownFile.ts';
import { PageLayout } from './pageLayout.ts';

// The home page's layout: its title and lead beside a picture of the app, then each of its sections,
// which list the other pages.
export class HomeLayout extends PageLayout {
  protected title() {
    return `${this.parts.page.title} · Desktop app for Claude Code`;
  }

  protected metadata() {
    return '<meta property="og:type" content="website">';
  }

  protected main() {
    const { page, renderer } = this.parts;
    const [picture, ...sections] = MarkdownFile.sectionsOf(page.body);
    return `<div class="home">
<div class="hero">
<div>
<h1>${Html.escape(page.title)}</h1>
<p class="lead">${Html.escape(page.lead)}</p>
</div>
${renderer.render(picture)}</div>
${sections.map((section) => `<section>${renderer.render(section)}</section>`).join('\n')}
<footer>
${this.about()}
</footer>
</div>`;
  }
}
