// The element a centre-column sits in, which keeps --column-area-left on it: where its
// content starts, in px from the window's left edge, which the column needs to stay where
// it is in the window (see src/styles/centreColumn.css).
export class ColumnArea {
  // The ref of the element, as <div ref={ColumnArea.ref}>. It sets --column-area-left
  // again whenever the element changes size, as it does when a panel beside it changes
  // width, before the window paints, so the column is never drawn anywhere else; a window
  // that changes width leaves where the element starts as it was. React calls the ref
  // again each time the element is shown, such as a hidden tab's chat when you go back to
  // it, so it follows the element on screen.
  static ref(element: HTMLElement | null) {
    if (!element) return;
    // It reports the element's size once as it starts, before the window paints.
    const observer = new ResizeObserver(() => {
      const padding = parseFloat(getComputedStyle(element).paddingLeft) || 0;
      const left = element.getBoundingClientRect().left + element.clientLeft + padding;
      element.style.setProperty('--column-area-left', `${left}px`);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }
}
