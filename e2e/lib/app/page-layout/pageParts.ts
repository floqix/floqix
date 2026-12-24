import type { Box } from './interfaces/Box.ts';
import type { PagePart } from './interfaces/PagePart.ts';

// The parts of the app's page that have to be whole to be read or used, which
// LayoutProblems goes through: each line of its text, its icons and images, its fields,
// and its buttons with a fill. It also says what an element is, such as whether text
// truncates in it. It runs in the page, which gets it as its source (see PageLayout), so
// it uses nothing from outside itself but the page.
export class PageParts {
  // What takes a click or typing, what of that is typed in, and what draws an image.
  private static readonly CONTROLS =
    'button, a[href], input, textarea, select, [role="button"], [role="tab"], [role^="menuitem"], [role="checkbox"], [role="radio"], [role="switch"]';
  private static readonly FIELDS = 'input, textarea, select';
  private static readonly GRAPHICS = 'svg, img, canvas, video';

  // The styles read so far, by their elements, as the same few are read over and over.
  private readonly styles = new Map<Element, CSSStyleDeclaration>();

  // Every part that shows, or some of it, now or once it's scrolled to.
  all() {
    return [...this.lines(), ...this.solids()].filter(PageParts.isReachable);
  }

  // Every other element that nothing shows through, with what of it shows: what could hide
  // a part.
  surfaces() {
    return [...document.body.querySelectorAll('*')]
      .filter((element) => !this.isSolid(element) && this.isOpaque(element) && PageParts.shows(element))
      .map((element) => ({ element, shown: PageParts.overlap(element.getBoundingClientRect(), this.clipOf(element.parentElement, this.styleOf(element).position).clip) }));
  }

  styleOf(element: Element) {
    const style = this.styles.get(element) ?? getComputedStyle(element);
    this.styles.set(element, style);
    return style;
  }

  // Whether nothing shows through element's own background.
  isOpaque(element: Element) {
    const { backgroundColor, backgroundImage } = this.styleOf(element);
    // Chromium writes a colour that's see-through as rgba(0, 0, 0, 0.5) or oklch(0.5 0 0 / 0.5).
    const alpha = /(?:\/|rgba\(.*,)\s*([\d.]+)\)$/.exec(backgroundColor)?.[1] ?? '1';
    return backgroundImage !== 'none' || Number(alpha) > 0.9;
  }

  // Whether text in element that has no room for the rest ends in an ellipsis.
  truncates(element: Element) {
    for (let node: Element | null = element; node; node = node.parentElement) {
      const style = this.styleOf(node);
      if (style.overflowX !== 'visible' && (style.textOverflow === 'ellipsis' || style.webkitLineClamp !== 'none')) return true;
      if (!style.display.startsWith('inline')) return false;
    }
    return false;
  }

  // The button, link or field that element is in, or is, or null.
  static controlOf(element: Element) {
    return element.closest(PageParts.CONTROLS);
  }

  // Where one and other overlap: a box without a size, or with one below 0, when they don't.
  static overlap(one: Box, other: Box): Box {
    return {
      left: Math.max(one.left, other.left),
      top: Math.max(one.top, other.top),
      right: Math.min(one.right, other.right),
      bottom: Math.min(one.bottom, other.bottom),
    };
  }

  // part in words, for a message: its text, or what it is and its name, and the button or
  // field it's in.
  static describe({ element, text }: Pick<PagePart, 'element' | 'text'>) {
    const control = PageParts.controlOf(element);
    const inside = control && control !== element ? ` in ${PageParts.named(control)}` : '';
    return text ? `the text "${PageParts.shortened(text.data)}"${inside}` : `${PageParts.named(element)}${inside}`;
  }

  // The lines of the page's text, as they wrap.
  private lines() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const lines: PagePart[] = [];
    while (walker.nextNode()) {
      const text = walker.currentNode;
      const element = text.parentElement;
      if (!(text instanceof Text) || !element || !text.data.trim() || !PageParts.shows(element)) continue;
      const range = document.createRange();
      range.selectNodeContents(text);
      for (const line of range.getClientRects()) lines.push(this.part(element, line, 'static', element, text));
    }
    return lines;
  }

  // The icons, images, fields and filled buttons.
  private solids() {
    return [...document.body.querySelectorAll('*')]
      .filter((element) => this.isSolid(element) && PageParts.shows(element))
      .map((element) => this.part(element, this.boxOf(element), this.styleOf(element).position, element.parentElement));
  }

  private isSolid(element: Element) {
    if (element.parentElement?.closest('svg')) return false;
    return element.matches(`${PageParts.GRAPHICS}, ${PageParts.FIELDS}`) || (element.matches(PageParts.CONTROLS) && this.isOpaque(element));
  }

  // Where element is, less a field's padding at its sides, which an icon may lie over, as a
  // search field's does.
  private boxOf(element: Element): Box {
    const { left, top, right, bottom } = element.getBoundingClientRect();
    if (!element.matches(PageParts.FIELDS)) return { left, top, right, bottom };
    const { paddingLeft, paddingRight } = this.styleOf(element);
    return { left: left + Number.parseFloat(paddingLeft), top, right: right - Number.parseFloat(paddingRight), bottom };
  }

  // The part that element draws in box, placed as position says in the element around.
  private part(element: Element, box: Box, position: string, around: Element | null, text?: Text): PagePart {
    const { clip, reach, scrollsAcross, scroller } = this.clipOf(around, position);
    return { element, text, box, clip, shown: PageParts.overlap(box, clip), reachable: PageParts.overlap(box, reach), scrollsAcross, scroller };
  }

  // Where something in around, placed as position says, can show now: the window, less what
  // each element around it clips off (clip); the same once it's scrolled up or down to
  // (reach); and which of those elements scroll to the rest. What's placed absolutely isn't
  // clipped by an element that isn't positioned.
  private clipOf(around: Element | null, position: string) {
    let clip: Box = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    let reach: Box = { left: 0, top: -Infinity, right: innerWidth, bottom: Infinity };
    let scrollsAcross = false;
    let scroller: Element | null = null;
    let placed = position;
    for (let node = around; node && node !== document.documentElement; node = node.parentElement) {
      const style = this.styleOf(node);
      const holdsAll = [style.transform, style.translate, style.scale, style.rotate, style.filter, style.backdropFilter].some((value) => value !== 'none');
      if (placed === 'fixed' && !holdsAll) continue;
      if (placed === 'absolute' && style.position === 'static' && !holdsAll) continue;
      placed = style.position;
      if (style.overflowX === 'visible' && style.overflowY === 'visible') continue;
      const box = node.getBoundingClientRect();
      const [left, top] = [box.left + node.clientLeft, box.top + node.clientTop];
      const inside = { left, top, right: left + node.clientWidth, bottom: top + node.clientHeight };
      clip = PageParts.overlap(clip, inside);
      if (/auto|scroll/.test(style.overflowX) && node.scrollWidth > node.clientWidth + 1) scrollsAcross = true;
      if (/auto|scroll/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1) scroller ??= node;
      // What scrolls brings all that it holds into sight, so from it on, only the sides clip.
      reach = PageParts.overlap(reach, scroller ? { ...inside, top: -Infinity, bottom: Infinity } : inside);
    }
    return { clip, reach: scroller ? reach : clip, scrollsAcross, scroller };
  }

  // Whether element shows: it isn't hidden or see-through, or under a panel that covers it,
  // where it's inert.
  private static shows(element: Element) {
    return element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !element.closest('[inert]');
  }

  // Whether part has a size, and is where some of it shows, if only once it's scrolled to,
  // rather than folded away, or there for screen readers alone.
  private static isReachable({ box, clip, reachable }: PagePart) {
    return box.right - box.left >= 1 && box.bottom - box.top >= 1 && clip.right - clip.left >= 2 && reachable.bottom - reachable.top >= 1;
  }

  // element in words: what it is, and its name.
  private static named(element: Element) {
    const name = element.getAttribute('aria-label') ?? element.getAttribute('title') ?? element.getAttribute('alt') ?? element.textContent ?? '';
    const words = PageParts.shortened(name);
    return `${element.getAttribute('role') ?? element.tagName.toLowerCase()}${words && ` "${words}"`}`;
  }

  private static shortened(text: string) {
    const words = text.replace(/\s+/g, ' ').trim();
    return words.length > 50 ? `${words.slice(0, 50)}…` : words;
  }
}
