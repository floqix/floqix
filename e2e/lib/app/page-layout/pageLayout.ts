import type { DevTools } from '../dev-tools/devTools.ts';
import { LayoutProblems } from './layoutProblems.ts';
import { PageParts } from './pageParts.ts';

// Says what's wrong with how the app's page is laid out, at the size it draws at: what's
// cut off, squeezed until it can't be read, or drawn over something else. A reference
// screenshot can't say, as it shows only that the page looks as it did, right or wrong.
export class PageLayout {
  // The classes that find it, which run in the page, so it gets their source.
  private static readonly PAGE_PROBLEMS = `(() => {
    ${PageParts.toString()}
    ${LayoutProblems.toString()}
    return new LayoutProblems(new PageParts()).all();
  })()`;

  private readonly page: DevTools;

  constructor(page: DevTools) {
    this.page = page;
  }

  // What's wrong with the page's layout as it shows now, each thing in a sentence.
  async problems() {
    // As LayoutProblems.all answers.
    return (await this.page.evaluate(PageLayout.PAGE_PROBLEMS)) as string[];
  }
}
