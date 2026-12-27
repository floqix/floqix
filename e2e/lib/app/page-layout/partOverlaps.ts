import { Boxes } from './boxes.ts';
import type { ElementStyles } from './elementStyles.ts';
import type { Box } from './interfaces/Box.ts';
import type { DrawnElement } from './interfaces/DrawnElement.ts';
import type { PagePart } from './interfaces/PagePart.ts';
import type { PartOverlap } from './interfaces/PartOverlap.ts';
import type { ShownElement } from './interfaces/ShownElement.ts';
import type { PageParts } from './pageParts.ts';

// Finds the parts of the page that something is drawn over, other than what floats there on
// purpose, such as a menu, which hides what's under it. It runs in the page (see
// PageLayout).
export class PartOverlaps {
  // How far a part may go over another, in px, across and down, and a line of text over
  // another line, as a line's box is a little taller than its letters.
  private static readonly OVER = { across: 2, down: 3, downLines: 6 };

  private readonly page: PageParts;
  private readonly styles: ElementStyles;

  constructor(page: PageParts, styles: ElementStyles) {
    this.page = page;
    this.styles = styles;
  }

  // Which of parts something is drawn over, with what that is, once they're scrolled to too.
  among(parts: PagePart[]): PartOverlap[] {
    return [...this.inSight(parts), ...this.outOfSight(parts)];
  }

  private inSight(parts: PagePart[]) {
    // What the pointer goes through isn't found where it is (see depthIn).
    const pointedAt = document.head.appendChild(document.createElement('style'));
    pointedAt.textContent = '*, *::before, *::after { pointer-events: auto !important; }';
    const shown = parts.filter((part) => part.shown.bottom - part.shown.top >= 1);
    const above = [...shown, ...this.page.surfaces()];
    const overlaps = shown.flatMap((below) => above.filter((each) => this.isDrawnOver(each, below)).map((each) => ({ above: each, below })));
    pointedAt.remove();
    return overlaps;
  }

  // There's no asking which of two things is the topmost out of sight, but two that scroll
  // together are as far apart there as they'll be in sight, and where they overlap, one is
  // drawn over the other, whichever it is.
  private outOfSight(parts: PagePart[]) {
    const overlaps: PartOverlap[] = [];
    for (const [scroller, together] of Map.groupBy(parts, (part) => part.scroller)) {
      if (!scroller) continue;
      let above: PagePart[] = [];
      for (const part of together.toSorted((one, other) => one.reachable.top - other.reachable.top)) {
        above = above.filter((each) => each.reachable.bottom > part.reachable.top);
        overlaps.push(...above.filter((each) => this.overlapOutOfSight(each, part)).map((each) => ({ above: part, below: each })));
        above.push(part);
      }
    }
    return overlaps;
  }

  private overlapOutOfSight(one: PagePart, other: PagePart) {
    if (!PartOverlaps.overlapTooMuch(one, other, Boxes.overlap(one.reachable, other.reachable))) return false;
    if (PartOverlaps.overlapTooMuch(one, other, Boxes.overlap(one.shown, other.shown))) return false;
    return !this.floatsOver(one.element, other.element) && !this.floatsOver(other.element, one.element);
  }

  private isDrawnOver(above: ShownElement, below: PagePart) {
    const both = Boxes.overlap(above.shown, below.shown);
    if (!PartOverlaps.overlapTooMuch(above, below, both)) return false;
    const stack = document.elementsFromPoint((both.left + both.right) / 2, (both.top + both.bottom) / 2);
    const [depth, depthBelow] = [above.element, below.element].map((element) => PartOverlaps.depthIn(stack, element));
    if (depth >= depthBelow) return false;
    // What hides the one below there, if anything does. When that isn't the one above, it's
    // what's drawn over it, if it isn't meant to be.
    const cover = stack.slice(0, depthBelow).find((each) => this.styles.isOpaque(each) && !each.contains(below.element) && !below.element.contains(each));
    return !cover || (cover === above.element && !this.floatsOver(cover, below.element));
  }

  // Whether above floats over below, as what's placed there on purpose does: a menu, a
  // dialog, or a header that stays as what's under it scrolls.
  private floatsOver(above: Element, below: Element) {
    for (let node: Element | null = above; node && !node.contains(below); node = node.parentElement) {
      if (/absolute|fixed|sticky/.test(this.styles.of(node).position)) return true;
    }
    return false;
  }

  // Whether one and other overlap by more than a little, both being where they do, and
  // neither holds the other.
  private static overlapTooMuch(one: DrawnElement, other: DrawnElement, both: Box) {
    if (one.element.contains(other.element) || other.element.contains(one.element)) return false;
    const down = one.text && other.text ? PartOverlaps.OVER.downLines : PartOverlaps.OVER.down;
    return both.right - both.left > PartOverlaps.OVER.across && both.bottom - both.top > down;
  }

  // How far down element is in stack, the elements at a point of the page, the topmost
  // first, or past its end when it isn't there.
  private static depthIn(stack: Element[], element: Element) {
    const depth = stack.findIndex((each) => element.contains(each));
    return depth === -1 ? stack.length : depth;
  }
}
