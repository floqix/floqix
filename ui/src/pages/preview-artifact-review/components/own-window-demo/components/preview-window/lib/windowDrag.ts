import { useRef, useSyncExternalStore, type PointerEvent } from 'react';

// How far a demo's preview window has been dragged by its title bar from where it opened,
// made once for each window by useWindowDrag, which draws the window again as it moves. A
// drag starts as the left button goes down on the title bar (start), follows the pointer
// (move), which the bar keeps while the button is down, and ends as it comes up (end).
export class WindowDrag {
  // How far the window has moved, in px, and where the pointer was, less that, as the
  // drag started, or undefined between drags.
  private moved = { x: 0, y: 0 };
  private from: { x: number; y: number } | undefined;
  private readonly listeners = new Set<() => void>();

  // The drag of the window that calls it, made once for it.
  static useWindowDrag() {
    const made = useRef<WindowDrag | null>(null);
    made.current ??= new WindowDrag();
    const drag = made.current;
    useSyncExternalStore(drag.subscribe, drag.offset);
    return drag;
  }

  // How far the window has moved from where it opened, in px.
  readonly offset = () => this.moved;

  start(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    this.from = { x: event.clientX - this.moved.x, y: event.clientY - this.moved.y };
  }

  move(event: PointerEvent<HTMLElement>) {
    if (!this.from) return;
    this.moved = { x: event.clientX - this.from.x, y: event.clientY - this.from.y };
    for (const listener of this.listeners) listener();
  }

  end() {
    this.from = undefined;
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}
