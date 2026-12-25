import type { PagePart } from './interfaces/PagePart.ts';
import { PageParts } from './pageParts.ts';

// What a message calls a part of the page. It runs in the page (see PageLayout).
export class PartNames {
  // part's text, or what it is and its own name, and the button or field it's in.
  static of({ element, text }: Pick<PagePart, 'element' | 'text'>) {
    const control = PageParts.controlOf(element);
    const inside = control && control !== element ? ` in ${PartNames.ofElement(control)}` : '';
    return text ? `the text "${PartNames.shortened(text.data)}"${inside}` : `${PartNames.ofElement(element)}${inside}`;
  }

  // What element is, and its name.
  private static ofElement(element: Element) {
    const name = element.getAttribute('aria-label') ?? element.getAttribute('title') ?? element.getAttribute('alt') ?? element.textContent ?? '';
    const words = PartNames.shortened(name);
    return `${element.getAttribute('role') ?? element.tagName.toLowerCase()}${words && ` "${words}"`}`;
  }

  private static shortened(text: string) {
    const words = text.replace(/\s+/g, ' ').trim();
    return words.length > 50 ? `${words.slice(0, 50)}…` : words;
  }
}
