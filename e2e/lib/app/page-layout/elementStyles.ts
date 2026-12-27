// How the page's elements are styled, each read once, as the same few are asked about over
// and over. It runs in the page (see PageLayout).
export class ElementStyles {
  // The styles read so far, by their elements.
  private readonly read = new Map<Element, CSSStyleDeclaration>();

  of(element: Element) {
    const style = this.read.get(element) ?? getComputedStyle(element);
    this.read.set(element, style);
    return style;
  }

  // Whether nothing shows through element's own background.
  isOpaque(element: Element) {
    const { backgroundColor, backgroundImage } = this.of(element);
    // Chromium writes a colour that's see-through as rgba(0, 0, 0, 0.5) or oklch(0.5 0 0 / 0.5).
    const alpha = /(?:\/|rgba\(.*,)\s*([\d.]+)\)$/.exec(backgroundColor)?.[1] ?? '1';
    return backgroundImage !== 'none' || Number(alpha) > 0.9;
  }

  // element, then each element around it, out to the root.
  static *upFrom(element: Element) {
    yield element;
    for (let parent = element.parentElement; parent; parent = parent.parentElement) yield parent;
  }

  // Whether text in element that has no room for the rest ends in an ellipsis.
  truncates(element: Element) {
    for (const node of ElementStyles.upFrom(element)) {
      const style = this.of(node);
      if (style.overflowX !== 'visible' && (style.textOverflow === 'ellipsis' || style.webkitLineClamp !== 'none')) return true;
      if (!style.display.startsWith('inline')) return false;
    }
    return false;
  }
}
