import type { UniqueIdentifier } from '@dnd-kit/core';

// What a ReorderList tells its items (see ReorderableItem): whether they can be dragged, as
// they can while it has more than one and isn't disabled, which one was just dropped, while one was, and
// takeDropClick (see DropClick.take). An item outside a list isn't reorderable.
export interface ReorderState {
  reorderable: boolean;
  droppedId?: UniqueIdentifier;
  takeDropClick: (id: UniqueIdentifier) => boolean;
}
