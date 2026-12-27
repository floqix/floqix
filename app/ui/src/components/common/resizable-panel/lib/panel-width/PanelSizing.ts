import type { Edge } from '../../../lib/edge/edge.ts';

// How a ResizablePanel is sized (see ResizablePanel): the edge you drag, its default
// width, which a double-click goes back to (defaultWidth), the narrowest and widest you
// can drag it to, in px, the room it leaves what's beside it (roomBeside), if any,
// whether it takes its parent's whole width for now instead (covering), and the key in
// localStorage under which its width is remembered between runs (storageKey).
export interface PanelSizing {
  edge: Edge;
  defaultWidth: number;
  minWidth: number;
  maxWidth: number;
  roomBeside?: number;
  covering: boolean;
  storageKey: string;
}
