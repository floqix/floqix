import type { RefCallback } from 'react';

// The element a centre-column sits in, which keeps --column-area-left on it: where its
// content starts, in px from the window's left edge, which the column needs to stay where
// it is in the window (see src/styles/centreColumn.css).
export class ColumnArea {
  // The ref of the element, as <div ref={ColumnArea.ref}>. It sets --column-area-left as
  // React puts the element in the page, so the column is in its place before anything
  // reads where it is, such as where a click lands before the next frame; without it, the
  // column would start out as if its element began at the window's left edge. It sets it
  // again whenever the element changes size, as it does when a panel beside it changes
  // width, before the window paints, so the column is never drawn anywhere else; a window
  // that changes width leaves where the element starts as it was. React calls the ref
  // again each time the element is shown, such as a hidden tab's chat when you go back to
  // it, so it follows the element on screen.
  static readonly ref: RefCallback<HTMLElement> = (element) => {
    if (!element) return;
    ColumnArea.keepLeft(element);
    const observer = new ResizeObserver(() => ColumnArea.keepLeft(element));
    observer.observe(element);
    return () => observer.disconnect();
  };

  // Keeps on element where its content starts, in px from the window's left edge.
  private static keepLeft(element: HTMLElement) {
    const padding = parseFloat(getComputedStyle(element).paddingLeft) || 0;
    const left = element.getBoundingClientRect().left + element.clientLeft + padding;
    element.style.setProperty('--column-area-left', `${left}px`);
  }
}
