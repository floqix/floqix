import type { Target } from './Target.ts';

// What a picture of the app for the documentation shows of its page (see App.picture), in the
// page's pixels: the smallest box that holds all that of points at, or all of the page without
// it, with padding around it, and no wider than width nor taller than height, from its top
// left, where the whole of it would be too small to read.
export interface PictureFrame {
  of?: Target[];
  padding?: number;
  width?: number;
  height?: number;
}
