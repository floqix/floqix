// The edge of something that you drag to resize it (see EdgeDrag), such as a panel's
// (ResizablePanel), with what's its own: how far a move of the pointer widens it, and the
// classes that place what goes along it, kept whole for Tailwind to find. It's the right
// edge (RightEdge), such as the sidebar's, or the left (LeftEdge), such as a side panel's;
// Edges holds one of each.
export abstract class Edge {
  // How much wider a drag of the edge from startX to x makes what it resizes, in px.
  abstract widening(startX: number, x: number): number;

  // Where what's in a panel sits, against this edge, so it moves with the edge as the
  // panel opens and closes.
  abstract contentPlace(): string;

  // Where a panel sits over what's beside it (see covering in ResizablePanel): against its
  // parent's side across from this edge, so it slides out past that side.
  abstract coveringPlace(): string;

  // Where a resize handle's hit target sits on this edge (see ResizeHandle).
  abstract handlePlace(): string;

  // How far in from the top and bottom a resize handle's line stops on this edge: 28px on
  // the sidebar's right edge and 20px on a side panel's left one, or 16% of the way in on
  // something as short as a column header.
  abstract handleLineInset(): string;
}
