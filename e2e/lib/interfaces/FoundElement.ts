// Where an element a test points at is on the page, and what shows of it (see
// PageElements): its middle, x and y, its box, its text as it shows, and what's over its
// middle when that isn't it, such as a popup's backdrop, or null.
export interface FoundElement {
  x: number;
  y: number;
  left: number;
  top: number;
  width: number;
  height: number;
  text: string;
  covered: string | null;
}
