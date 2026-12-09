// A drag of the edge under way: the handle that has the pointer, where the drag started,
// the widest it may make the panel, the width it has set, and whether it has moved the
// edge yet.
export interface Drag {
  handle: HTMLDivElement;
  pointerId: number;
  startX: number;
  startWidth: number;
  widest: number;
  width: number;
  changed: boolean;
}
