import { useState, type PointerEvent } from 'react';

// Scrolls the box that an image is in as you drag the image with the mouse. A finger scrolls it
// without this, as it does any page.
export class ImageDrag {
  // How far the pointer moves, in px, for a press to be a drag rather than a click.
  private static readonly DRAGS_OVER = 4;

  private pressedAt?: { x: number; y: number };
  private lastAt?: { x: number; y: number };
  private dragged = false;

  static useImageDrag() {
    const [drag] = useState(() => new ImageDrag());
    return drag;
  }

  // Whether the last press was a drag, so that the click it ends in isn't one.
  wasDrag() {
    return this.dragged;
  }

  readonly press = (event: PointerEvent<HTMLElement>) => {
    this.dragged = false;
    if (event.button !== 0 || event.pointerType !== 'mouse') return;
    this.pressedAt = { x: event.clientX, y: event.clientY };
    this.lastAt = this.pressedAt;
  };

  readonly move = (event: PointerEvent<HTMLElement>) => {
    if (!this.pressedAt || !this.lastAt) return;
    if (!this.dragged) {
      if (Math.hypot(event.clientX - this.pressedAt.x, event.clientY - this.pressedAt.y) < ImageDrag.DRAGS_OVER) return;
      this.dragged = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    event.currentTarget.scrollBy(this.lastAt.x - event.clientX, this.lastAt.y - event.clientY);
    this.lastAt = { x: event.clientX, y: event.clientY };
  };

  readonly release = () => {
    this.pressedAt = undefined;
    this.lastAt = undefined;
  };
}
