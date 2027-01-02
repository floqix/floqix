import type { Target } from './Target.ts';

// What a picture of the app for the documentation shows of its page (see App.picture), in the
// page's pixels: the smallest box that holds all that of points at, or all of the page without
// it, with padding around it, and no wider than width nor taller than height, from its top
// left, where the whole of it would be too small to read. All that ring points at gets a ring
// around it, such as the button that a step has someone click.
export interface PictureFrame {
  of?: Target[];
  ring?: Target[];
  padding?: number;
  width?: number;
  height?: number;
}
