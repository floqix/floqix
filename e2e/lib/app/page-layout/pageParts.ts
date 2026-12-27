import { Boxes } from './boxes.ts';
import type { Clipping } from './clipping.ts';
import type { ElementStyles } from './elementStyles.ts';
import type { Box } from './interfaces/Box.ts';
import type { PagePart } from './interfaces/PagePart.ts';

// Finds the parts of the app's page that have to be whole to be read or used: each line of
// its text, its icons and images, its fields, and its buttons with a fill. It runs in the
// page (see PageLayout).
export class PageParts {
  // What takes a click or typing, what of that is typed in, and what draws an image.
  private static readonly CONTROLS =
    'button, a[href], input, textarea, select, [role="button"], [role="tab"], [role^="menuitem"], [role="checkbox"], [role="radio"], [role="switch"]';
  private static readonly FIELDS = 'input, textarea, select';
  private static readonly GRAPHICS = 'svg, img, canvas, video';

  private readonly styles: ElementStyles;
  private readonly clipping: Clipping;

  constructor(styles: ElementStyles, clipping: Clipping) {
    this.styles = styles;
    this.clipping = clipping;
  }

  // Every part that shows, or some of it, now or once it's scrolled to.
  all() {
    return [...this.lines(), ...this.solids()].filter(PageParts.isReachable);
  }

  // Every other element that nothing shows through, with what of it shows: what could hide
  // a part.
  surfaces() {
    return [...document.body.querySelectorAll('*')]
      .filter((element) => !this.isSolid(element) && this.styles.isOpaque(element) && PageParts.shows(element))
      .map((element) => ({
        element,
        shown: Boxes.overlap(element.getBoundingClientRect(), this.clipping.of(this.styles.of(element).position, element.parentElement ?? undefined).clip),
      }));
  }

  // The button, link or field that element is in, or is, or null when there.s none.
  static controlOf(element: Element) {
    return element.closest(PageParts.CONTROLS);
  }

  // The lines of the page's text, as they wrap.
  private lines() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const lines: PagePart[] = [];
    while (walker.nextNode()) {
      const text = walker.currentNode;
      const element = text.parentElement;
      if (!(text instanceof Text) || !element || !text.data.trim() || !PageParts.shows(element)) continue;
      const range = document.createRange();
      range.selectNodeContents(text);
      for (const line of range.getClientRects()) lines.push(this.part(element, line, 'static', element, text));
    }
    return lines;
  }

  // The icons, images, fields and filled buttons.
  private solids() {
    return [...document.body.querySelectorAll('*')]
      .filter((element) => this.isSolid(element) && PageParts.shows(element))
      .map((element) => this.part(element, this.boxOf(element), this.styles.of(element).position, element.parentElement ?? undefined));
  }

  private isSolid(element: Element) {
    if (element.parentElement?.closest('svg')) return false;
    return element.matches(`${PageParts.GRAPHICS}, ${PageParts.FIELDS}`) || (element.matches(PageParts.CONTROLS) && this.styles.isOpaque(element));
  }

  // Where element is, less a field's padding at its sides, which an icon may lie over, as a
  // search field's does.
  private boxOf(element: Element): Box {
    const { left, top, right, bottom } = element.getBoundingClientRect();
    if (!element.matches(PageParts.FIELDS)) return { left, top, right, bottom };
    const { paddingLeft, paddingRight } = this.styles.of(element);
    return { left: left + Number.parseFloat(paddingLeft), top, right: right - Number.parseFloat(paddingRight), bottom };
  }

  // The part that element draws in box, placed as position says in the element around.
  private part(element: Element, box: Box, position: string, around?: Element, text?: Text): PagePart {
    const { clip, reach, scrollsAcross, scroller } = this.clipping.of(position, around);
    return { element, text, box, clip, shown: Boxes.overlap(box, clip), reachable: Boxes.overlap(box, reach), scrollsAcross, scroller };
  }

  // Whether element shows: it isn't hidden or see-through, or under a panel that covers it,
  // where it's inert.
  private static shows(element: Element) {
    return element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !element.closest('[inert]');
  }

  // Whether part has a size, and is where some of it shows, if only once it's scrolled to,
  // rather than folded away, or there for screen readers alone.
  private static isReachable({ box, clip, reachable }: PagePart) {
    return box.right - box.left >= 1 && box.bottom - box.top >= 1 && clip.right - clip.left >= 2 && reachable.bottom - reachable.top >= 1;
  }
}
