// How a ResizablePanel is sized (see ResizablePanel): the edge you drag, the width it
// starts at and a double-click goes back to (defaultWidth), the narrowest and widest you
// can drag it to, in px, the room it leaves what's beside it (roomBeside), if any, and
// the key in localStorage under which its width is remembered between runs (storageKey).
export interface PanelSizing {
  edge: 'left' | 'right';
  defaultWidth: number;
  minWidth: number;
  maxWidth: number;
  roomBeside?: number;
  storageKey: string;
}
