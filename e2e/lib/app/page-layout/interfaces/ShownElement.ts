import type { Box } from './Box.ts';
import type { DrawnElement } from './DrawnElement.ts';

// Something the page draws, with shown, what of it shows there now: a PagePart, or an element
// that nothing shows through, which PageParts.surfaces finds, either of which can be drawn over
// a part (see PartOverlaps).
export interface ShownElement extends DrawnElement {
  shown: Box;
}
