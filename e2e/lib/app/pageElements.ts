import type { DevTools } from '../dev-tools/devTools.ts';
import type { FoundElement } from './interfaces/FoundElement.ts';
import type { PageFindOptions } from './interfaces/PageFindOptions.ts';
import type { PageQuery } from './interfaces/PageQuery.ts';
import type { Target } from './interfaces/Target.ts';
import { Stillness } from './stillness.ts';

// Finds what a test points at on the app's page (see Target), and says where it is.
export class PageElements {
  // Resolves in the page once it has drawn a whole frame: the second it asks for starts
  // only after the first has ended, with all that's done as a frame is drawn.
  static readonly FRAME_DRAWN = 'new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))';

  // Finds what a query points at on the page (see Target), and says where it is
  // (FoundElement), in a list of one, or an empty list when nothing that shows has it; or,
  // for count, how many things it points at. Brought into view first when scroll asks and
  // it's out of the window or scrolled out of sight in what holds it, or when there's a
  // revealMargin and it, or that much around it, is out of view in what it scrolls in, such as
  // a dialog. It runs in the page, so it's sent as its source, and uses nothing from outside
  // itself. What it leaves undefined, the page leaves out of what it sends back.
  private static readonly PAGE_FIND = (query: PageQuery, { scroll = false, revealMargin, count = false }: PageFindOptions) => {
    // The styles of element, and of each element that holds it.
    const stylesOf = (element: Element) => {
      const styles = [getComputedStyle(element)];
      for (let node = element.parentElement; node; node = node.parentElement) styles.push(getComputedStyle(node));
      return styles;
    };
    // Whether element is on the page as it's drawn, if only see-through: it has a size, and
    // nothing hides it.
    const isDrawn = (element: Element) => {
      const box = element.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && stylesOf(element).every(({ display, visibility }) => display !== 'none' && visibility !== 'hidden');
    };
    // Whether element is see-through, as every row of a menu is when the menu starts to fade in.
    const isSeeThrough = (element: Element) => stylesOf(element).some(({ opacity }) => opacity === '0');
    // The names element goes by: its text as it shows, and its aria-label, title,
    // placeholder and alt.
    const namesOf = (element: Element) => {
      const text = element instanceof HTMLElement ? element.innerText : (element.textContent ?? '');
      const names = [text.replace(/\s+/g, ' ').trim()];
      for (const attribute of ['aria-label', 'title', 'placeholder', 'alt']) {
        const value = element.getAttribute(attribute)?.trim();
        if (value) names.push(value);
      }
      return names;
    };
    const named = (element: Element, { text, source, flags }: PageQuery) => {
      if (text !== undefined) return namesOf(element).includes(text);
      if (source === undefined) return true;
      const pattern = new RegExp(source, flags);
      return namesOf(element).some((each) => pattern.test(each));
    };
    // The elements under root that query points at, in the page's order, the innermost
    // of those that hold one another. While that one is see-through, it doesn't show yet, and
    // what's around it, whose text has its text in it, isn't found in its place: a click in the
    // middle of a menu that starts to fade in picks whichever row is there.
    const all = (each: PageQuery, root: ParentNode): Element[] => {
      const roots = each.within ? pick(all(each.within, root), each.within.nth) : [root];
      const found = roots.flatMap((inside) => [...inside.querySelectorAll(each.selector ?? '*')].filter((element) => named(element, each) && isDrawn(element)));
      const innermost = found.filter((element) => !found.some((other) => other !== element && element.contains(other)));
      return innermost.filter((element) => !isSeeThrough(element));
    };
    const pick = (elements: Element[], nth = 0) => {
      const element = elements.at(nth);
      return element ? [element] : [];
    };
    // Whether the middle of element, whose box is box, is scrolled out of sight in something
    // that holds it, as a button low in a dialog's steps can be, behind the dialog's own.
    const isScrolledAway = (element: Element, box: DOMRect) => {
      const scrolls = (overflow: string) => overflow === 'auto' || overflow === 'scroll';
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      for (let node = element.parentElement; node; node = node.parentElement) {
        const { overflowX, overflowY } = getComputedStyle(node);
        const { left, right, top, bottom } = node.getBoundingClientRect();
        if ((scrolls(overflowX) && (x < left || x > right)) || (scrolls(overflowY) && (y < top || y > bottom))) return true;
      }
      return false;
    };
    if (count) return all(query, document).length;
    const [element] = pick(all(query, document), query.nth);
    if (!element) return [];
    if (revealMargin !== undefined && (element instanceof HTMLElement || element instanceof SVGElement)) {
      element.style.scrollMargin = `${revealMargin}px`;
      element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      element.style.scrollMargin = '';
    }
    let box = element.getBoundingClientRect();
    if (scroll && (box.bottom < 0 || box.top > innerHeight || box.right < 0 || box.left > innerWidth || isScrolledAway(element, box))) {
      element.scrollIntoView({ block: 'center', inline: 'nearest' });
      box = element.getBoundingClientRect();
    }
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const hit = document.elementFromPoint(x, y);
    const covered =
      hit && hit !== element && !element.contains(hit) && !hit.contains(element)
        ? `${hit.tagName.toLowerCase()} "${namesOf(hit).find(Boolean)?.slice(0, 60) ?? ''}"`
        : undefined;
    const text = element instanceof HTMLElement ? element.innerText : (element.textContent ?? '');
    const value = element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement ? element.value : undefined;
    // What it holds shows past its edges only where it doesn't clip it or scroll it.
    const style = getComputedStyle(element);
    const contentWidth = style.overflowX === 'visible' ? Math.max(box.width, element.scrollWidth) : box.width;
    const contentHeight = style.overflowY === 'visible' ? Math.max(box.height, element.scrollHeight) : box.height;
    const focused = document.activeElement === element;
    return [{ x, y, left: box.left, top: box.top, width: box.width, height: box.height, contentWidth, contentHeight, text, value, focused, covered }];
  };

  private readonly page: DevTools;

  constructor(page: DevTools) {
    this.page = page;
  }

  // Where what target points at is now, or undefined when nothing that shows has it,
  // brought into view first when scroll asks.
  async locate(target: Target, { scroll = false }: { scroll?: boolean } = {}) {
    // As PAGE_FIND answers when it isn't counting.
    return ((await this.page.evaluate(PageElements.pageFind(target, { scroll }))) as FoundElement[]).at(0);
  }

  // Brings what target points at into view, with margin around it, in all that it scrolls in, no
  // further than it takes.
  async reveal(target: Target, margin: number) {
    await this.page.evaluate(PageElements.pageFind(target, { revealMargin: margin }));
  }

  // Where each of what target points at is now, its nth aside.
  async locateAll(target: Target) {
    const nths = Array.from({ length: await this.count(target) }, (_, nth) => nth);
    const found = await Promise.all(nths.map((nth) => this.locate({ ...target, nth })));
    return found.filter((each) => each !== undefined);
  }

  // How many of what target points at show now, its nth aside.
  async count(target: Target) {
    // As PAGE_FIND answers when it's counting.
    return (await this.page.evaluate(PageElements.pageFind(target, { count: true }))) as number;
  }

  // A check for a wait (see Wait.until), which finds what target points at once it has
  // stopped moving: where it is now is where it was a frame or more before.
  stopped(target: Target) {
    const stillness = new Stillness(2, PageElements.samePlace);
    return async () => {
      const found = await this.locateInNewFrame(target);
      PageElements.see(stillness, found);
      return stillness.isStill() ? found : undefined;
    };
  }

  // A check for a wait (see Wait.until), which finds what target points at once a hand
  // could click it: brought into view, it has stopped moving, and nothing covers its
  // middle. It throws while something does, such as a dialog's backdrop, to say what.
  inReach(target: Target) {
    const stillness = new Stillness(2, PageElements.samePlace);
    return async () => {
      const found = await this.locateInNewFrame(target, { scroll: true });
      if (found?.covered) throw new Error(`It's covered by ${found.covered}.`);
      PageElements.see(stillness, found);
      return stillness.isStill() ? found : undefined;
    };
  }

  // target in words, for a message that it never showed.
  static describe(target: Target): string {
    const { name, pattern, selector, within, nth } = target;
    const named = name !== undefined ? `"${name}"` : pattern && String(pattern);
    // One that has a name or a pattern alone is said as it.
    if (named && selector === undefined && within === undefined && nth === undefined) return named;
    const parts = [selector ?? 'what', named ? `named ${named}` : ''];
    if (target.nth !== undefined) parts.push(`(number ${target.nth})`);
    if (target.within !== undefined) parts.push(`in ${PageElements.describe(target.within)}`);
    return parts.filter(Boolean).join(' ');
  }

  // Where what target points at is, as locate says it, once the page has drawn another
  // frame since the last look of this kind. What's animated moves only as a frame is drawn,
  // and where few are, as on GitHub's macOS runners, it would otherwise seem still between
  // two of them. Each look asks the page for the frame that the next one waits for, which
  // is mostly drawn by then, so only a page that draws slowly makes the next one later.
  private async locateInNewFrame(target: Target, { scroll = false }: { scroll?: boolean } = {}) {
    const look = `(window.e2eFrameDrawn ?? Promise.resolve()).then(() => {
      const found = ${PageElements.pageFind(target, { scroll })};
      window.e2eFrameDrawn = ${PageElements.FRAME_DRAWN};
      return found;
    })`;
    // As PAGE_FIND answers when it isn't counting.
    return ((await this.page.evaluate(look)) as FoundElement[]).at(0);
  }

  // Takes in a look at an element, found, or at none, which is like no other.
  private static see(stillness: Stillness<FoundElement>, found?: FoundElement) {
    if (found) stillness.see(found);
    else stillness.forget();
  }

  // Whether two finds of an element have it in the same place.
  private static samePlace(one: FoundElement, other: FoundElement) {
    return one.x === other.x && one.y === other.y && one.width === other.width;
  }

  // PAGE_FIND's call for target, for the page to run.
  private static pageFind(target: Target, options: PageFindOptions) {
    return `(${PageElements.PAGE_FIND.toString()})(${JSON.stringify(PageElements.query(target))}, ${JSON.stringify(options)})`;
  }

  // target as the page reads it (see PageQuery).
  private static query(target: Target): PageQuery {
    return {
      ...(target.name !== undefined && { text: target.name }),
      ...(target.pattern && { source: target.pattern.source, flags: target.pattern.flags }),
      ...(target.selector !== undefined && { selector: target.selector }),
      ...(target.within !== undefined && { within: PageElements.query(target.within) }),
      ...(target.nth !== undefined && { nth: target.nth }),
    };
  }
}
