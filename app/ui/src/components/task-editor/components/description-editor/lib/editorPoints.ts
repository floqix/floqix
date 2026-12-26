import type { ChipToken } from './interfaces/ChipToken';
import type { TextReference } from './interfaces/TextReference';

// Where things in a task's description are drawn, for its skill menu and its card to open
// under them: each point is the left of the thing and the bottom of its line, in pixels
// from the top left of area, the element they're drawn in.
export class EditorPoints {
  // Under the slash of the /name being typed (token).
  static ofToken(token: ChipToken, area: HTMLElement) {
    return EditorPoints.under(EditorPoints.firstCharacter(token.node, token.start), area);
  }

  // Under the start of a skill named in text (reference).
  static ofText(reference: TextReference, area: HTMLElement) {
    return EditorPoints.under(EditorPoints.firstCharacter(reference.node, reference.reference.start), area);
  }

  // Under element, such as a chip.
  static ofElement(element: HTMLElement, area: HTMLElement) {
    return EditorPoints.under(element.getBoundingClientRect(), area);
  }

  private static firstCharacter(node: Text, start: number) {
    const range = document.createRange();
    range.setStart(node, start);
    range.setEnd(node, Math.min(start + 1, node.length));
    return range.getBoundingClientRect();
  }

  private static under(rect: DOMRect, area: HTMLElement) {
    const areaRect = area.getBoundingClientRect();
    return { left: rect.left - areaRect.left, top: rect.bottom - areaRect.top };
  }
}
