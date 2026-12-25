import type { PagePart } from './PagePart.ts';

// A part of the page (below) that something is drawn over (above): another part, or an
// element that nothing shows through.
export interface PartOverlap {
  above: Pick<PagePart, 'element' | 'text'>;
  below: PagePart;
}
