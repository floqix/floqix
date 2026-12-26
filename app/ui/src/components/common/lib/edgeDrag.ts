import type { PointerEvent } from 'react';

// A drag of an edge that resizes something under way, such as a panel's (PanelWidth),
// from the press on its resize handle (ResizeHandle) until the pointer lets go: it keeps
// up with the pointer however fast it moves, in either direction, and knows whether it
// has moved the edge yet, as a press alone changes nothing.
export class EdgeDrag {
  // The handle that has the pointer, and where the drag started.
  private readonly handle: HTMLElement;
  private readonly pointerId: number;
  private readonly startX: number;
  private readonly startWidth: number;
  // Which edge is dragged, and what holds a width within its limits as they were when the
  // drag started.
  private readonly edge: 'left' | 'right';
  private readonly clamp: (width: number) => number;
  // The width it has set, once it has moved the edge.
  private width: number;
  private moved = false;

  // Starts a drag on the handle pressed (event), from the width of what it resizes
  // (startWidth). The handle captures the pointer, so every move reaches it, even over
  // what's beside it or outside the window.
  constructor(event: PointerEvent<HTMLElement>, startWidth: number, edge: 'left' | 'right', clamp: (width: number) => number) {
    this.handle = event.currentTarget;
    this.pointerId = event.pointerId;
    this.startX = event.clientX;
    this.startWidth = startWidth;
    this.edge = edge;
    this.clamp = clamp;
    this.width = startWidth;
    this.handle.setPointerCapture(this.pointerId);
  }

  // The width the pointer at x has dragged it to, or undefined while it hasn't moved the
  // edge yet. Dragging a left edge to the left widens it, as does dragging a right edge
  // to the right. Each move sets the width from where the drag started instead of adding
  // up small steps.
  widthAt(x: number): number | undefined {
    const delta = this.edge === 'left' ? this.startX - x : x - this.startX;
    const next = this.clamp(this.startWidth + delta);
    if (!this.moved && next === this.startWidth) return undefined;
    this.moved = true;
    this.width = next;
    return next;
  }

  // Ends the drag: the handle lets the pointer go. It gives the width the drag set, or
  // undefined when it never moved the edge.
  end(): number | undefined {
    if (this.handle.hasPointerCapture(this.pointerId)) {
      this.handle.releasePointerCapture(this.pointerId);
    }
    return this.moved ? this.width : undefined;
  }
}
