// The middle of a demo's frame, which keeps --centre-home on it: where its middle is, in
// px from the window's left edge, as the app's centre panel keeps its own (see
// CentrePanel and src/styles/centreColumn.css). With it, the page's column in the frame
// stays where it is as the details open beside it, as the Skills page's list does, rather
// than moving to the middle of what's left.
export class DemoCentre {
  // The ref of the frame, as <div ref={DemoCentre.ref}>. It sets --centre-home again
  // whenever the frame changes size, as when the window does.
  static ref(element: HTMLElement | null) {
    if (!element) return;
    const observer = new ResizeObserver(() => {
      const box = element.getBoundingClientRect();
      element.style.setProperty('--centre-home', `${box.left + box.width / 2}px`);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }
}
