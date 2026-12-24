// The middle of a demo's panel, for the app's own pages drawn in it, a task's page and the
// one New task opens: --centre-home, which the column they sit in is centred on (see
// src/styles/centreColumn.css), set on what they're in to its own middle, in px from the
// window's left edge, as CentrePanel sets it on the app's panel. It follows the panel as
// it changes size, before the window paints.
export class PanelCentre {
  // The ref of what the page is in, as <div ref={PanelCentre.ref}>.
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
