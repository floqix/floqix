import type { ReorderHandle } from '../../../../../lib/interfaces/ReorderHandle.ts';

export interface ReorderItemState {
  reordering: boolean;
  reorderable: boolean;
  handle: ReorderHandle;
}
