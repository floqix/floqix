import { Edge } from './edge';

// The right edge, such as the sidebar's or a column header's: dragging it to the right
// widens what it's on.
export class RightEdge extends Edge {
  widening(startX: number, x: number) {
    return x - startX;
  }

  contentPlace() {
    return 'right-0';
  }

  coveringPlace() {
    return 'absolute inset-y-0 left-0 z-20';
  }

  handlePlace() {
    return '-right-1.5';
  }

  handleLineInset() {
    return 'inset-y-[min(1.75rem,16%)]';
  }
}
