import type { ReorderHandle } from '../../../../lib/interfaces/ReorderHandle.ts';

// What an item of a ReorderList is drawn with (see ReorderItem): whether it's being dragged
// now (reordering), so it can show the grip icon (ReorderGrip); whether it can be
// (reorderable), so it can show a grabbing hand; and the props to spread on the element a
// drag starts from (handle).
export interface ReorderItemState {
  reordering: boolean;
  reorderable: boolean;
  handle: ReorderHandle;
}
