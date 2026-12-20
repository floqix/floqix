import type { UniqueIdentifier } from '@dnd-kit/core';

// What a ReorderList tells its items: whether it has more than one, which one was just
// dropped, and takeDropClick (see DropClick.take). An item outside a list isn't
// reorderable.
export interface ReorderState {
  reorderable: boolean;
  droppedId: UniqueIdentifier | null;
  takeDropClick: (id: UniqueIdentifier) => boolean;
}
