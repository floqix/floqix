import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Parser } from 'marked';
import type { Token } from 'marked';
import type { SearchEntry } from '../../browser/search-box/search-index/interfaces/SearchEntry.ts';
import { Html } from '../html/html.ts';
import { MarkdownFile } from '../markdown-file/markdownFile.ts';
import type { Repository } from '../repository/repository.ts';

// The guide on GitHub, docs/guide.md, which has what no page of the documentation covers yet. The
// search looks through its sections too, so that it finds every part of the app.
export class Guide {
  // Its page on GitHub.
  readonly url: string;
  private readonly markdown: MarkdownFile;

  constructor(repositoryFolder: string, repository: Repository) {
    const file = join(repositoryFolder, 'docs', 'guide.md');
    this.url = repository.urlOf(file);
    this.markdown = new MarkdownFile(readFileSync(file, 'utf8'));
  }

  // Each of its headings after its title, with what's under it. What comes before those only says
  // where to find what.
  entries(): SearchEntry[] {
    const [, , ...sections] = MarkdownFile.sectionsOf(this.markdown.tokens);
    return sections.map(([heading, ...content]) => ({
      title: Guide.textOf([heading]),
      place: 'Guide on GitHub',
      url: `${this.url}#${this.markdown.anchorOf(heading)}`,
      text: Guide.textOf(content),
    }));
  }

  private static textOf(tokens: Token[]) {
    return Html.text(new Parser().parse(tokens));
  }
}
