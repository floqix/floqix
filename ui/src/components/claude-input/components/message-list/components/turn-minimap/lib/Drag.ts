// A press on the column that scrolls as a scrollbar's thumb would: the pointer that
// pressed, and where it and the list were then.
export interface Drag {
  pointerId: number;
  startY: number;
  startScrollTop: number;
}
