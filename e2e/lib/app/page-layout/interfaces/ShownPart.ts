import type { Box } from './Box.ts';
import type { PartElement } from './PartElement.ts';

// Something the page draws, and shown, what of it shows now.
export interface ShownPart extends PartElement {
  shown: Box;
}
