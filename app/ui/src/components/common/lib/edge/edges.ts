import { LeftEdge } from './leftEdge';
import { RightEdge } from './rightEdge';

// One of each Edge, for what's resized to name the edge you drag, as in
// <ResizablePanel edge={Edges.LEFT}>.
export class Edges {
  static readonly LEFT = new LeftEdge();
  static readonly RIGHT = new RightEdge();
}
