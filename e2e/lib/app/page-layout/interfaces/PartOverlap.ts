import type { PagePart } from './PagePart.ts';
import type { PartElement } from './PartElement.ts';

// A part of the page (below) that something is drawn over (above): another part, or an
// element that nothing shows through.
export interface PartOverlap {
  above: PartElement;
  below: PagePart;
}
