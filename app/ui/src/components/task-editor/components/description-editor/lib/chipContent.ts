import type { SlashCommand } from '@/lib/bridge';
import type { ChipPiece } from './chipPiece';
import { SkillPiece } from './skillPiece';
import { TextPiece } from './textPiece';

// What a task's description holds in its editable element (see DescriptionEditor), read
// from it and written to it: text, and skills as chips, each an element you can't type
// into, which Backspace deletes whole. A chip for a skill the project has is in the link
// blue on a faint blue fill, 4px corners and 2px in at its sides; one the project has no
// skill for, as after you pick another project, is grey and struck through. One that's
// scrolled to has 128px under it, for its card (see SkillCard).
export class ChipContent {
  private static readonly CHIP = 'scroll-mb-32 rounded-[4px] bg-drop-target px-0.5 text-link';
  private static readonly CHIP_MISSING = 'scroll-mb-32 rounded-[4px] bg-muted px-0.5 text-passive line-through';
  private static readonly NO_BREAK_SPACE = /\u00a0/g;

  // The pieces root holds now. A line break the browser leaves last, to keep an empty
  // line open, is no text of its own, and a block it wraps a new line in starts one.
  static read(root: HTMLElement): ChipPiece[] {
    return Array.from(root.childNodes).flatMap((node, index, nodes): ChipPiece[] => {
      const name = ChipContent.chipName(node);
      if (name !== undefined) return [new SkillPiece(name)];
      if (node.nodeName === 'BR') return index === nodes.length - 1 ? [] : [new TextPiece('\n')];
      if (node instanceof HTMLDivElement || node instanceof HTMLParagraphElement) return [new TextPiece('\n'), ...ChipContent.read(node)];
      if (node instanceof HTMLElement) return ChipContent.read(node);
      return [new TextPiece((node.textContent ?? '').replace(ChipContent.NO_BREAK_SPACE, ' '))];
    });
  }

  // Puts pieces in root in place of what it holds, each chip marked by whether skills has
  // its skill.
  static write(root: HTMLElement, pieces: ChipPiece[], skills: SlashCommand[]) {
    root.replaceChildren(...pieces.map((piece) => (piece instanceof SkillPiece ? ChipContent.chip(piece.name, skills) : document.createTextNode(piece.toText()))));
  }

  // pieces as HTML, for the browser to insert where the cursor is, which it can undo.
  static html(pieces: ChipPiece[], skills: SlashCommand[]): string {
    return pieces.map((piece) => (piece instanceof SkillPiece ? ChipContent.chip(piece.name, skills).outerHTML : ChipContent.escaped(piece.toText()))).join('');
  }

  // The skill's name if node is a chip.
  static chipName(node?: Node) {
    return node instanceof HTMLElement ? node.dataset.skill : undefined;
  }

  // How many characters node stands for in the description's text: a chip its /name, a
  // line break one.
  static lengthOf(node: Node): number {
    const name = ChipContent.chipName(node);
    if (name !== undefined) return name.length + 1;
    return node.nodeName === 'BR' ? 1 : (node.textContent ?? '').length;
  }

  private static chip(name: string, skills: SlashCommand[]): HTMLElement {
    const chip = document.createElement('span');
    chip.contentEditable = 'false';
    chip.dataset.skill = name;
    chip.className = skills.some((skill) => skill.name.toLowerCase() === name.toLowerCase()) ? ChipContent.CHIP : ChipContent.CHIP_MISSING;
    chip.textContent = `/${name}`;
    return chip;
  }

  private static escaped(text: string) {
    const span = document.createElement('span');
    span.textContent = text;
    return span.innerHTML;
  }
}
