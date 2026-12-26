import type { SlashCommand } from '@/lib/bridge';
import type { SkillReference } from '../../../lib/interfaces/SkillReference';
import { SkillReferences } from '../../../lib/skillReferences';

// A piece of option C's description: text, or a skill as a chip, by its name.
export type ChipPiece = { kind: 'text'; text: string } | { kind: 'skill'; name: string };

// What option C's description holds, read from and written to its editable element: text,
// and skills as chips, each an element you can't type into, which Backspace deletes
// whole. A chip for a skill the project has is in the link blue on a faint blue fill; one
// the project has no skill for, as after you pick another project, is grey and struck
// through. As text, as Claude gets it, a chip is its /name.
export class ChipContent {
  private static readonly CHIP = 'rounded-[4px] bg-drop-target px-1 text-link';
  private static readonly CHIP_MISSING = 'rounded-[4px] bg-muted px-1 text-passive line-through';

  // The pieces of text, with each skill it names that skills has as a chip.
  static fromText(text: string, skills: SlashCommand[]): ChipPiece[] {
    const pieces: ChipPiece[] = [];
    let from = 0;
    for (const reference of SkillReferences.in(text, skills).filter((each) => each.status === 'skill')) {
      pieces.push({ kind: 'text', text: text.slice(from, reference.start) }, { kind: 'skill', name: reference.name });
      from = reference.end;
    }
    pieces.push({ kind: 'text', text: text.slice(from) });
    return pieces;
  }

  // The pieces root holds now.
  static read(root: HTMLElement): ChipPiece[] {
    return Array.from(root.childNodes).flatMap((node): ChipPiece[] => {
      const name = ChipContent.chipName(node);
      if (name !== undefined) return [{ kind: 'skill', name }];
      if (node.nodeName === 'BR') return [{ kind: 'text', text: '\n' }];
      // A browser can wrap a new line in a block of its own.
      if (node instanceof HTMLDivElement) return [{ kind: 'text', text: '\n' }, ...ChipContent.read(node)];
      return [{ kind: 'text', text: node.textContent ?? '' }];
    });
  }

  // Puts pieces in root in place of what it holds, each chip marked by whether skills has it.
  static write(root: HTMLElement, pieces: ChipPiece[], skills: SlashCommand[]) {
    root.replaceChildren(...pieces.map((piece) => (piece.kind === 'text' ? document.createTextNode(piece.text) : ChipContent.chip(piece.name, skills))));
  }

  // The text Claude gets for pieces.
  static toText(pieces: ChipPiece[]): string {
    return pieces.map((piece) => (piece.kind === 'text' ? piece.text : `/${piece.name}`)).join('');
  }

  // A chip for the skill named name.
  static chip(name: string, skills: SlashCommand[]): HTMLElement {
    const chip = document.createElement('span');
    chip.contentEditable = 'false';
    chip.dataset.skill = name;
    chip.className = skills.some((skill) => skill.name === name) ? ChipContent.CHIP : ChipContent.CHIP_MISSING;
    chip.textContent = `/${name}`;
    return chip;
  }

  // The skill's name if node is a chip.
  static chipName(node: Node | null | undefined): string | undefined {
    return node instanceof HTMLElement ? node.dataset.skill : undefined;
  }

  // What a card says of the chip for name, against skills.
  static referenceOf(name: string, skills: SlashCommand[]): SkillReference {
    const skill = skills.find((each) => each.name === name);
    if (skill) return { start: 0, end: 0, name, status: 'skill', skill };
    const typo = SkillReferences.in(`/${name}`, skills).find((each) => each.status === 'typo');
    return typo ?? { start: 0, end: 0, name, status: 'unknown' };
  }
}
