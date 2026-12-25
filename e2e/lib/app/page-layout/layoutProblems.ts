import { Boxes } from './boxes.ts';
import type { ElementStyles } from './elementStyles.ts';
import type { PagePart } from './interfaces/PagePart.ts';
import { PageParts } from './pageParts.ts';
import { PartNames } from './partNames.ts';
import { PartOverlaps } from './partOverlaps.ts';

// What's wrong with how the app's page is laid out: which of its parts (see PageParts) are
// cut off, squeezed until they can't be read, or drawn over one another. It runs in the
// page (see PageLayout).
export class LayoutProblems {
  // How far a part may go past an edge, in px, at its sides, and at its top and bottom, as
  // positions are rounded.
  private static readonly PAST = { across: 2, down: 3 };
  // Truncated to less than this, in px, text says nothing before its ellipsis.
  private static readonly LEAST_SHOWN = 24;
  // Broken into this many lines, of fewer characters each than this, text is too squeezed
  // to read.
  private static readonly SQUEEZED = { lines: 4, characters: 12 };

  private readonly parts: PagePart[];
  private readonly overlaps: PartOverlaps;
  private readonly styles: ElementStyles;

  constructor(page: PageParts, styles: ElementStyles) {
    this.parts = page.all();
    this.overlaps = new PartOverlaps(page, styles);
    this.styles = styles;
  }

  // Everything that's wrong, each thing in a sentence, what has to be scrolled to included.
  all() {
    return [...new Set([...this.cutOff(), ...this.truncated(), ...this.outsideControl(), ...this.squeezed(), ...this.drawnOver()])];
  }

  // What the side of something around it cuts off, such as a panel's, or the window's own
  // edge, with nothing that scrolls to the rest and no ellipsis to say there's more.
  private cutOff() {
    const problems: string[] = [];
    for (const part of this.parts) {
      const across = Boxes.past(part.box, part.clip).across;
      const down = Boxes.past(part.box, { left: 0, top: 0, right: innerWidth, bottom: innerHeight }).down;
      if (across > LayoutProblems.PAST.across && !part.scrollsAcross && !(part.text && this.styles.truncates(part.element))) {
        problems.push(`${PartNames.of(part)} is cut off at the side, with ${Math.round(across)}px of it out of sight`);
      }
      if (down > LayoutProblems.PAST.down && !part.scroller) {
        problems.push(`${PartNames.of(part)} goes ${Math.round(down)}px past the window's top or bottom`);
      }
    }
    return problems;
  }

  // Text whose ellipsis leaves next to nothing of it.
  private truncated() {
    return this.parts
      .filter((part) => part.text && !part.scrollsAcross && Boxes.past(part.box, part.clip).across > LayoutProblems.PAST.across && this.styles.truncates(part.element))
      .map((part) => ({ part, width: Math.max(0, part.shown.right - part.shown.left) }))
      .filter(({ width }) => width < LayoutProblems.LEAST_SHOWN)
      .map(({ part, width }) => `${PartNames.of(part)} is truncated to ${Math.round(width)}px`);
  }

  // Text that goes past the edges of the button or link it's in.
  private outsideControl() {
    const problems: string[] = [];
    for (const part of this.parts) {
      const control = part.text && PageParts.controlOf(part.element);
      if (!control || this.styles.of(control).display === 'inline') continue;
      const { across, down } = Boxes.past(part.reachable, control.getBoundingClientRect());
      if (across > LayoutProblems.PAST.across || down > LayoutProblems.PAST.down) {
        problems.push(`${PartNames.of(part)} goes ${Math.round(Math.max(across, down))}px past its edges`);
      }
    }
    return problems;
  }

  // Text broken into many short lines, unless the line breaks are its own, as in code.
  private squeezed() {
    const lines = Map.groupBy(
      this.parts.filter((part) => part.text && this.styles.of(part.element).whiteSpaceCollapse === 'collapse'),
      (part) => part.text,
    );
    return [...lines.values()]
      .filter(({ length, 0: { text } }) => length >= LayoutProblems.SQUEEZED.lines && (text?.data.trim().length ?? 0) / length < LayoutProblems.SQUEEZED.characters)
      .map((each) => `${PartNames.of(each[0])} is squeezed into ${each.length} lines`);
  }

  // What's drawn over something else.
  private drawnOver() {
    return this.overlaps.among(this.parts).map(({ above, below }) => `${PartNames.of(above)} is drawn over ${PartNames.of(below)}`);
  }
}
