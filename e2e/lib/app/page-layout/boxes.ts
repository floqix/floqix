import type { Box } from './interfaces/Box.ts';

// How two boxes on the page lie to each other. It runs in the page (see PageLayout).
export class Boxes {
  // Where one and other overlap: a box without a size, or with one below 0, when they don't.
  static overlap(one: Box, other: Box): Box {
    return {
      left: Math.max(one.left, other.left),
      top: Math.max(one.top, other.top),
      right: Math.min(one.right, other.right),
      bottom: Math.min(one.bottom, other.bottom),
    };
  }

  // How far box goes past the edges of around, in px: the further of its two sides, and of
  // its top and bottom, below 0 when it's inside them.
  static past(box: Box, around: Box) {
    return {
      across: Math.max(box.right - around.right, around.left - box.left),
      down: Math.max(box.bottom - around.bottom, around.top - box.top),
    };
  }
}
