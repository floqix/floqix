import { ChipContent } from './chipContent';
import type { ChipToken } from './ChipToken';

// Where the cursor is in option C's editable description (root), as the chat's text box
// finds the slash command being typed (see SlashToken), and where the chip just before
// it is, and moves it.
export class ChipCaret {
  private static readonly BEFORE_CURSOR = /(^|\s)\/([^\s/]*)$/;
  private static readonly AFTER_CURSOR = /^\S*/;

  // The /name typed at the cursor in root, or undefined.
  static tokenAt(root: HTMLElement): ChipToken | undefined {
    const selection = window.getSelection();
    const node = selection?.anchorNode;
    if (!selection?.isCollapsed || !(node instanceof Text) || !root.contains(node)) return undefined;
    const offset = selection.anchorOffset;
    const found = ChipCaret.BEFORE_CURSOR.exec(node.data.slice(0, offset));
    if (!found) return undefined;
    const after = ChipCaret.AFTER_CURSOR.exec(node.data.slice(offset))?.[0] ?? '';
    if (after.includes('/')) return undefined;
    return { node, start: found.index + found[1].length, end: offset + after.length, query: found[2] };
  }

  // The chip just before the cursor in root, or undefined.
  static chipBefore(root: HTMLElement): HTMLElement | undefined {
    const selection = window.getSelection();
    const node = selection?.anchorNode;
    if (!selection?.isCollapsed || !node || !root.contains(node)) return undefined;
    const before = node === root ? root.childNodes[selection.anchorOffset - 1] : selection.anchorOffset === 0 ? node.previousSibling : null;
    return ChipContent.chipName(before) !== undefined && before instanceof HTMLElement ? before : undefined;
  }

  // Puts the cursor just after node.
  static placeAfter(node: Node) {
    const range = document.createRange();
    range.setStartAfter(node);
    range.collapse(true);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
  }

  // Where the slash of token is drawn, from the top left of area: its left, and the
  // bottom of its line.
  static pointOf(token: ChipToken, area: HTMLElement) {
    const range = document.createRange();
    range.setStart(token.node, token.start);
    range.setEnd(token.node, Math.min(token.start + 1, token.node.length));
    return ChipCaret.below(range.getBoundingClientRect(), area);
  }

  // Where element's bottom left is, from the top left of area.
  static pointUnder(element: HTMLElement, area: HTMLElement) {
    return ChipCaret.below(element.getBoundingClientRect(), area);
  }

  private static below(rect: DOMRect, area: HTMLElement) {
    const areaRect = area.getBoundingClientRect();
    return { left: rect.left - areaRect.left, top: rect.bottom - areaRect.top };
  }
}
