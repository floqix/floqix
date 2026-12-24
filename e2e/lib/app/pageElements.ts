import type { DevTools } from './dev-tools/devTools.ts';
import type { FoundElement } from './interfaces/FoundElement.ts';
import type { Locator } from './interfaces/Locator.ts';
import { Stillness } from './stillness.ts';
import type { Check } from './wait.ts';

// What a test points at on the page, as a user finds it: its text, or its accessible name
// (its aria-label, title or placeholder), the whole of it, or a pattern it has in it, or
// a Locator, for when that isn't enough. Of the elements on the page that have it, it's
// the innermost: a button's label rather than the button, which a click still reaches.
export type Target = string | RegExp | Locator;

// A Target as the page reads it, which takes no RegExp (see PAGE_FIND).
type PageQuery = {
  name?: { text: string } | { source: string; flags: string };
  selector?: string;
  within?: PageQuery;
  nth?: number;
};

// Finds what a test points at on the app's page (see Target), and says where it is.
export class PageElements {
  // Resolves in the page once it has drawn a whole frame: the second it asks for starts
  // only after the first has ended, with all that's done as a frame is drawn.
  static readonly FRAME_DRAWN = 'new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))';

  // Finds what a query points at on the page (see Target), and says where it is
  // (FoundElement), or null when nothing that shows has it; or, for count, how many
  // things it points at. Brought into view first when scroll asks and it's out of view.
  // It runs in the page, so it's sent as its source, and uses nothing from outside itself.
  private static readonly PAGE_FIND = (query: PageQuery, scroll: boolean, count: boolean): FoundElement | number | null => {
    // Whether element shows: it has a size, and nothing hides it or makes it see-through.
    const shows = (element: Element) => {
      const box = element.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) return false;
      for (let node: Element | null = element; node; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
      }
      return true;
    };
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
    const named = (element: Element, name: PageQuery['name']) => {
      if (!name) return true;
      const names = namesOf(element);
      if (!('source' in name)) return names.includes(name.text);
      const pattern = new RegExp(name.source, name.flags);
      return names.some((each) => pattern.test(each));
    };
    // The elements under root that query points at, in the page's order, the innermost
    // of those that hold one another.
    const all = (each: PageQuery, root: ParentNode): Element[] => {
      const roots = each.within ? pick(all(each.within, root), each.within.nth) : [root];
      const found = roots.flatMap((inside) => [...inside.querySelectorAll(each.selector ?? '*')].filter((element) => named(element, each.name) && shows(element)));
      return found.filter((element) => !found.some((other) => other !== element && element.contains(other)));
    };
    const pick = (elements: Element[], nth = 0) => {
      const element = elements.at(nth);
      return element ? [element] : [];
    };
    if (count) return all(query, document).length;
    const [element] = pick(all(query, document), query.nth);
    if (!element) return null;
    let box = element.getBoundingClientRect();
    if (scroll && (box.bottom < 0 || box.top > innerHeight || box.right < 0 || box.left > innerWidth)) {
      element.scrollIntoView({ block: 'center', inline: 'nearest' });
      box = element.getBoundingClientRect();
    }
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const hit = document.elementFromPoint(x, y);
    const covered =
      hit && hit !== element && !element.contains(hit) && !hit.contains(element)
        ? `${hit.tagName.toLowerCase()} "${namesOf(hit).find(Boolean)?.slice(0, 60) ?? ''}"`
        : null;
    const text = element instanceof HTMLElement ? element.innerText : (element.textContent ?? '');
    const value = element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement ? element.value : null;
    // What it holds shows past its edges only where it doesn't clip it or scroll it.
    const style = getComputedStyle(element);
    const contentWidth = style.overflowX === 'visible' ? Math.max(box.width, element.scrollWidth) : box.width;
    const contentHeight = style.overflowY === 'visible' ? Math.max(box.height, element.scrollHeight) : box.height;
    const focused = document.activeElement === element;
    return { x, y, left: box.left, top: box.top, width: box.width, height: box.height, contentWidth, contentHeight, text, value, focused, covered };
  };

  private readonly page: DevTools;

  constructor(page: DevTools) {
    this.page = page;
  }

  // Where what target points at is now, or null when nothing that shows has it, brought
  // into view first when scroll asks.
  async locate(target: Target, { scroll = false }: { scroll?: boolean } = {}) {
    // As PAGE_FIND answers when it isn't counting.
    return (await this.page.evaluate(PageElements.pageFind(target, scroll, false))) as FoundElement | null;
  }

  // Where each of what target points at is now, its nth aside.
  async locateAll(target: Target) {
    const locator: Locator = typeof target === 'string' || target instanceof RegExp ? { name: target } : target;
    const nths = Array.from({ length: await this.count(target) }, (_, nth) => nth);
    const found = await Promise.all(nths.map((nth) => this.locate({ ...locator, nth })));
    return found.filter((each) => each !== null);
  }

  // How many of what target points at show now, its nth aside.
  async count(target: Target) {
    // As PAGE_FIND answers when it's counting.
    return (await this.page.evaluate(PageElements.pageFind(target, false, true))) as number;
  }

  // A check for a wait (see Wait.until), which finds what target points at once it has
  // stopped moving: where it is now is where it was a frame or more before.
  stopped(target: Target): Check<FoundElement> {
    const stillness = new Stillness(2, PageElements.samePlace);
    return async () => {
      const found = await this.locateInNewFrame(target);
      stillness.see(found);
      return stillness.isStill() && found;
    };
  }

  // A check for a wait (see Wait.until), which finds what target points at once a hand
  // could click it: brought into view, it has stopped moving, and nothing covers its
  // middle. It throws while something does, such as a dialog's backdrop, to say what.
  inReach(target: Target): Check<FoundElement> {
    const stillness = new Stillness(2, PageElements.samePlace);
    return async () => {
      const found = await this.locateInNewFrame(target, { scroll: true });
      if (found?.covered) throw new Error(`It's covered by ${found.covered}.`);
      stillness.see(found);
      return stillness.isStill() && found;
    };
  }

  // target in words, for a message that it never showed.
  static describe(target: Target): string {
    if (typeof target === 'string') return `"${target}"`;
    if (target instanceof RegExp) return String(target);
    const parts = [target.selector ?? 'what', target.name !== undefined ? `named ${PageElements.describe(target.name)}` : ''];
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
      const found = ${PageElements.pageFind(target, scroll, false)};
      window.e2eFrameDrawn = ${PageElements.FRAME_DRAWN};
      return found;
    })`;
    // As PAGE_FIND answers when it isn't counting.
    return (await this.page.evaluate(look)) as FoundElement | null;
  }

  // Whether two finds of an element, or of none (null), have it in the same place.
  private static samePlace(one: FoundElement | null, other: FoundElement | null) {
    return one !== null && other !== null && one.x === other.x && one.y === other.y && one.width === other.width;
  }

  // PAGE_FIND's call for target, for the page to run.
  private static pageFind(target: Target, scroll: boolean, count: boolean) {
    return `(${PageElements.PAGE_FIND.toString()})(${JSON.stringify(PageElements.query(target))}, ${scroll}, ${count})`;
  }

  // target as the page reads it (see PageQuery).
  private static query(target: Target): PageQuery {
    if (typeof target === 'string' || target instanceof RegExp) return { name: PageElements.queryName(target) };
    return {
      ...(target.name !== undefined && { name: PageElements.queryName(target.name) }),
      ...(target.selector !== undefined && { selector: target.selector }),
      ...(target.within !== undefined && { within: PageElements.query(target.within) }),
      ...(target.nth !== undefined && { nth: target.nth }),
    };
  }

  private static queryName(name: string | RegExp) {
    return name instanceof RegExp ? { source: name.source, flags: name.flags } : { text: name };
  }
}
