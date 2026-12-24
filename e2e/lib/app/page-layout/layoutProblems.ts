import type { Box } from './interfaces/Box.ts';
import type { PagePart } from './interfaces/PagePart.ts';
import { PageParts } from './pageParts.ts';

// What's wrong with how the app's page is laid out: which of its parts (see PageParts) are
// cut off, squeezed until they can't be read, or drawn over one another. It runs in the
// page, which gets it as its source, with PageParts (see PageLayout), so it uses nothing
// from outside itself but the page and that.
export class LayoutProblems {
  // How far a part may go past an edge, in px, as positions are rounded.
  private static readonly PAST = 2;
  // How far a part may go over another, across and down, and a line of text over another
  // line, as a line's box is a little taller than its letters.
  private static readonly OVER = { across: 2, down: 3, downLines: 6 };
  // Truncated to less than this, in px, text says nothing before its ellipsis.
  private static readonly LEAST_SHOWN = 24;
  // Broken into this many lines, of fewer characters each than this, text is too squeezed
  // to read.
  private static readonly SQUEEZED = { lines: 4, characters: 12 };

  private readonly page: PageParts;
  private readonly parts: PagePart[];

  constructor(page: PageParts) {
    this.page = page;
    this.parts = page.all();
  }

  // Everything that's wrong, each thing in a sentence, what has to be scrolled to included.
  all() {
    return [...new Set([...this.cutOff(), ...this.truncated(), ...this.outsideControl(), ...this.squeezed(), ...this.drawnOver(), ...this.drawnOverOutOfSight()])];
  }

  // What the side of something around it cuts off, such as a panel's, or the window's own
  // edge, with nothing that scrolls to the rest and no ellipsis to say there's more.
  private cutOff() {
    const problems: string[] = [];
    for (const part of this.parts) {
      const across = LayoutProblems.past(part.box, part.clip).across;
      const down = LayoutProblems.past(part.box, { left: 0, top: 0, right: innerWidth, bottom: innerHeight }).down;
      if (across > LayoutProblems.PAST && !part.scrollsAcross && !(part.text && this.page.truncates(part.element))) {
        problems.push(`${PageParts.describe(part)} is cut off at the side, with ${Math.round(across)}px of it out of sight`);
      }
      if (down > LayoutProblems.OVER.down && !part.scroller) {
        problems.push(`${PageParts.describe(part)} goes ${Math.round(down)}px past the window's top or bottom`);
      }
    }
    return problems;
  }

  // Text whose ellipsis leaves next to nothing of it.
  private truncated() {
    return this.parts
      .filter((part) => part.text && !part.scrollsAcross && LayoutProblems.past(part.box, part.clip).across > LayoutProblems.PAST && this.page.truncates(part.element))
      .map((part) => ({ part, width: Math.max(0, part.shown.right - part.shown.left) }))
      .filter(({ width }) => width < LayoutProblems.LEAST_SHOWN)
      .map(({ part, width }) => `${PageParts.describe(part)} is truncated to ${Math.round(width)}px`);
  }

  // Text that goes past the edges of the button or link it's in.
  private outsideControl() {
    const problems: string[] = [];
    for (const part of this.parts) {
      const control = part.text && PageParts.controlOf(part.element);
      if (!control || this.page.styleOf(control).display === 'inline') continue;
      const { across, down } = LayoutProblems.past(part.reachable, control.getBoundingClientRect());
      if (across > LayoutProblems.PAST || down > LayoutProblems.OVER.down) {
        problems.push(`${PageParts.describe(part)} goes ${Math.round(Math.max(across, down))}px past its edges`);
      }
    }
    return problems;
  }

  // Text broken into many short lines, unless the line breaks are its own, as in code.
  private squeezed() {
    const lines = Map.groupBy(
      this.parts.filter((part) => part.text && this.page.styleOf(part.element).whiteSpaceCollapse === 'collapse'),
      (part) => part.text,
    );
    return [...lines.values()]
      .filter(({ length, 0: { text } }) => length >= LayoutProblems.SQUEEZED.lines && (text?.data.trim().length ?? 0) / length < LayoutProblems.SQUEEZED.characters)
      .map((each) => `${PageParts.describe(each[0])} is squeezed into ${each.length} lines`);
  }

  // What's drawn over something else, other than what floats there on purpose, such as a
  // menu, which hides what's under it.
  private drawnOver() {
    // What the pointer goes through isn't found where it is (see depthIn).
    const pointedAt = document.head.appendChild(document.createElement('style'));
    pointedAt.textContent = '*, *::before, *::after { pointer-events: auto !important; }';
    const inSight = this.parts.filter(({ shown }) => shown.bottom - shown.top >= 1);
    const above = [...inSight, ...this.page.surfaces()];
    const problems = inSight.flatMap((below) => above.filter((each) => this.isDrawnOver(each, below)).map((each) => LayoutProblems.over(each, below)));
    pointedAt.remove();
    return problems;
  }

  // The same of what has to be scrolled to. There's no asking which of two things is the
  // topmost out of sight, but two that scroll together are as far apart there as they'll be
  // in sight, and where they overlap, one is drawn over the other, whichever it is.
  private drawnOverOutOfSight() {
    const problems: string[] = [];
    for (const [scroller, parts] of Map.groupBy(this.parts, (part) => part.scroller)) {
      if (!scroller) continue;
      let above: PagePart[] = [];
      for (const part of parts.toSorted((one, other) => one.reachable.top - other.reachable.top)) {
        above = above.filter((each) => each.reachable.bottom > part.reachable.top);
        problems.push(...above.filter((each) => this.overlapOutOfSight(each, part)).map((each) => LayoutProblems.over(part, each)));
        above.push(part);
      }
    }
    return problems;
  }

  private overlapOutOfSight(one: PagePart, other: PagePart) {
    if (!LayoutProblems.overlapTooMuch(one, other, PageParts.overlap(one.reachable, other.reachable))) return false;
    if (LayoutProblems.overlapTooMuch(one, other, PageParts.overlap(one.shown, other.shown))) return false;
    return !this.floatsOver(one.element, other.element) && !this.floatsOver(other.element, one.element);
  }

  private isDrawnOver(above: Pick<PagePart, 'element' | 'text' | 'shown'>, below: PagePart) {
    const both = PageParts.overlap(above.shown, below.shown);
    if (!LayoutProblems.overlapTooMuch(above, below, both)) return false;
    const stack = document.elementsFromPoint((both.left + both.right) / 2, (both.top + both.bottom) / 2);
    const [depth, depthBelow] = [above.element, below.element].map((element) => LayoutProblems.depthIn(stack, element));
    if (depth >= depthBelow) return false;
    // What hides the one below there, if anything does. When that isn't the one above, it's
    // what's drawn over it, if it isn't meant to be.
    const cover = stack.slice(0, depthBelow).find((each) => this.page.isOpaque(each) && !each.contains(below.element) && !below.element.contains(each));
    return !cover || (cover === above.element && !this.floatsOver(cover, below.element));
  }

  // Whether above floats over below, as what's placed there on purpose does: a menu, a
  // dialog, or a header that stays as what's under it scrolls.
  private floatsOver(above: Element, below: Element) {
    for (let node: Element | null = above; node && !node.contains(below); node = node.parentElement) {
      if (/absolute|fixed|sticky/.test(this.page.styleOf(node).position)) return true;
    }
    return false;
  }

  // Whether one and other overlap by more than a little, both being where they do, and
  // neither holds the other.
  private static overlapTooMuch(one: Pick<PagePart, 'element' | 'text'>, other: Pick<PagePart, 'element' | 'text'>, both: Box) {
    if (one.element.contains(other.element) || other.element.contains(one.element)) return false;
    const down = one.text && other.text ? LayoutProblems.OVER.downLines : LayoutProblems.OVER.down;
    return both.right - both.left > LayoutProblems.OVER.across && both.bottom - both.top > down;
  }

  // What's wrong when above is drawn over below.
  private static over(above: Pick<PagePart, 'element' | 'text'>, below: PagePart) {
    return `${PageParts.describe(above)} is drawn over ${PageParts.describe(below)}`;
  }

  // How far down element is in stack, the elements at a point of the page, the topmost
  // first, or past its end when it isn't there.
  private static depthIn(stack: Element[], element: Element) {
    const depth = stack.findIndex((each) => element.contains(each));
    return depth === -1 ? stack.length : depth;
  }

  // How far box goes past the edges of around, in px: the further of its two sides, and of
  // its top and bottom, below 0 when it's inside them.
  private static past(box: Box, around: Box) {
    return {
      across: Math.max(box.right - around.right, around.left - box.left),
      down: Math.max(box.bottom - around.bottom, around.top - box.top),
    };
  }
}
