import type { SlashCommand } from '../../../../../lib/bridge.ts';
import { SkillReferences } from '../../../lib/skill-references/skillReferences.ts';
import type { ChipPiece } from './chipPiece.ts';
import { SkillPiece } from './skillPiece.ts';
import { TextPiece } from './textPiece.ts';

// A task's description as its editor holds it, text and skills as chips, and as text, as
// it's kept and as Claude gets it, where a chip is its /name. Its tests run it in Node,
// which finds our files by their paths, with .ts.
export class ChipPieces {
  // The pieces of text, with each skill it names that skills has as a chip.
  static fromText(text: string, skills: SlashCommand[]): ChipPiece[] {
    const pieces: ChipPiece[] = [];
    let from = 0;
    for (const reference of SkillReferences.in(text, skills).filter((each) => each.skill)) {
      pieces.push(new TextPiece(text.slice(from, reference.start)), new SkillPiece(reference.name));
      from = reference.end;
    }
    pieces.push(new TextPiece(text.slice(from)));
    return pieces.filter((piece) => piece.toText() !== '');
  }

  // pieces, with each skill their text names that skills has as a chip, and their chips as
  // they were, as the skills are read once the page has opened.
  static withChips(pieces: ChipPiece[], skills: SlashCommand[]): ChipPiece[] {
    return pieces.flatMap((piece) => (piece instanceof TextPiece ? ChipPieces.fromText(piece.text, skills) : [piece]));
  }

  // The text that pieces make, as it's kept.
  static toText(pieces: ChipPiece[]): string {
    return pieces.map((piece) => piece.toText()).join('');
  }
}
