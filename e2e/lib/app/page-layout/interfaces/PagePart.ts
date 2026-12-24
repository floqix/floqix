import type { Box } from './Box.ts';

// Something the page draws that has to be whole to be read or used (see PageParts): a line
// of text, an icon or an image, a field, or a button with a fill. element is what draws it,
// and text the text it's a line of, for one. box is where it is, clip where it can show, as
// what's around it may clip it off, and shown what of the box shows there. scrollsAcross
// and scrollsDown say whether something around it scrolls to the rest.
export interface PagePart {
  element: Element;
  text?: Text;
  box: Box;
  clip: Box;
  shown: Box;
  scrollsAcross: boolean;
  scrollsDown: boolean;
}
