// Where an element a test points at is on the page, and what shows of it (see
// PageElements): its middle, x and y, its box, how far what it holds reaches from its
// box's top left corner, past its edges where it lets that show, as a long path can
// (contentWidth and contentHeight), its text as it shows, what's typed in it, for a
// field, or null, whether it has the focus, and what's over its middle when that isn't
// it, such as a dialog's backdrop, or null.
export interface FoundElement {
  x: number;
  y: number;
  left: number;
  top: number;
  width: number;
  height: number;
  contentWidth: number;
  contentHeight: number;
  text: string;
  value: string | null;
  focused: boolean;
  covered: string | null;
}
