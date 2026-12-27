import { Edge } from './edge';

// The left edge, such as a side panel's at the right of a page: dragging it to the left
// widens what it's on.
export class LeftEdge extends Edge {
  widening(startX: number, x: number) {
    return startX - x;
  }

  contentPlace() {
    return 'left-0';
  }

  coveringPlace() {
    return 'absolute inset-y-0 right-0 z-20';
  }

  handlePlace() {
    return '-left-1.5';
  }

  handleLineInset() {
    return 'inset-y-[min(1.25rem,16%)]';
  }
}
