import type { DevTools } from '../../dev-tools/devTools.ts';
import { Boxes } from './boxes.ts';
import { Clipping } from './clipping.ts';
import { ElementStyles } from './elementStyles.ts';
import { LayoutProblems } from './layoutProblems.ts';
import { PageParts } from './pageParts.ts';
import { PartNames } from './partNames.ts';
import { PartOverlaps } from './partOverlaps.ts';

// Says what's wrong with how the app's page is laid out, at the size it draws at: what's
// cut off, squeezed until it can't be read, or drawn over something else. A reference
// screenshot can't say, as it shows only that the page looks as it did, right or wrong.
export class PageLayout {
  // The classes that find it. They run in the page, which gets them as their source, so
  // they use nothing but the page and one another.
  private static readonly IN_PAGE = [Boxes, ElementStyles, Clipping, PageParts, PartNames, PartOverlaps, LayoutProblems];
  private static readonly PAGE_PROBLEMS = `(() => {
    ${PageLayout.IN_PAGE.map(String).join('\n')}
    const styles = new ElementStyles();
    return new LayoutProblems(new PageParts(styles, new Clipping(styles)), styles).all();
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
