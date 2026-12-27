import type { Box } from './Box.ts';
import type { ShownElement } from './ShownElement.ts';

// Something the page draws that has to be whole to be read or used (see PageParts): a line
// of text, an icon or an image, a field, or a button with a fill. element is what draws it,
// and text the text it's a line of, for one. box is where it is, clip where it can show, as
// what's around it may clip it off, shown what of the box shows there now, and reachable
// what of it shows once it's scrolled up or down to. scrollsAcross says whether something
// around it scrolls sideways to the rest, and scroller is the closest thing around it that
// scrolls up and down, or null.
export interface PagePart extends ShownElement {
  box: Box;
  clip: Box;
  reachable: Box;
  scrollsAcross: boolean;
  scroller: Element | null;
}
