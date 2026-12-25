import { Boxes } from './boxes.ts';
import type { ElementStyles } from './elementStyles.ts';
import type { Box } from './interfaces/Box.ts';
import type { Clip } from './interfaces/Clip.ts';

// Where on the page something can show, as the elements around it clip it. It runs in the
// page (see PageLayout).
export class Clipping {
  private readonly styles: ElementStyles;

  constructor(styles: ElementStyles) {
    this.styles = styles;
  }

  // Where what's in around, placed as position says, can show. What's placed absolutely isn't
  // clipped by an element that isn't positioned.
  of(around: Element | null, position: string): Clip {
    let clip: Box = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    let reach: Box = { left: 0, top: -Infinity, right: innerWidth, bottom: Infinity };
    let scrollsAcross = false;
    let scroller: Element | null = null;
    let placed = position;
    for (let node = around; node && node !== document.documentElement; node = node.parentElement) {
      const style = this.styles.of(node);
      const holdsAll = [style.transform, style.translate, style.scale, style.rotate, style.filter, style.backdropFilter].some((value) => value !== 'none');
      if (placed === 'fixed' && !holdsAll) continue;
      if (placed === 'absolute' && style.position === 'static' && !holdsAll) continue;
      placed = style.position;
      if (style.overflowX === 'visible' && style.overflowY === 'visible') continue;
      const box = node.getBoundingClientRect();
      const [left, top] = [box.left + node.clientLeft, box.top + node.clientTop];
      const inside = { left, top, right: left + node.clientWidth, bottom: top + node.clientHeight };
      clip = Boxes.overlap(clip, inside);
      if (/auto|scroll/.test(style.overflowX) && node.scrollWidth > node.clientWidth + 1) scrollsAcross = true;
      if (/auto|scroll/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1) scroller ??= node;
      // What scrolls brings all that it holds into sight, so from it on, only the sides clip.
      reach = Boxes.overlap(reach, scroller ? { ...inside, top: -Infinity, bottom: Infinity } : inside);
    }
    return { clip, reach: scroller ? reach : clip, scrollsAcross, scroller };
  }
}
