import type { Box } from './Box.ts';

// Where on the page something can show (see Clipping): now (clip), which is the window, less
// what each element around it clips off, and once it's scrolled up or down to (reach).
// scrollsAcross says whether one of those elements scrolls sideways to the rest, and
// scroller is the closest one that scrolls up and down, or null.
export interface Clip {
  clip: Box;
  reach: Box;
  scrollsAcross: boolean;
  scroller: Element | null;
}
