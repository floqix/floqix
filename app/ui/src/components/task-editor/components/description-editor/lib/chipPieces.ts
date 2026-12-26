import type { SlashCommand } from '../../../../../lib/bridge.ts';
import { SkillReferences } from '../../../lib/skillReferences.ts';
import type { ChipPiece } from './interfaces/ChipPiece.ts';

// A task's description as its editor holds it, text and skills as chips, and as text, as
// it's kept and as Claude gets it, where a chip is its /name. Its tests run it in Node,
// which finds our files by their paths, with .ts.
export class ChipPieces {
  // The pieces of text, with each skill it names that skills has as a chip.
  static fromText(text: string, skills: SlashCommand[]): ChipPiece[] {
    const pieces: ChipPiece[] = [];
    let from = 0;
    for (const reference of SkillReferences.in(text, skills).filter((each) => each.status === 'skill')) {
      pieces.push({ kind: 'text', text: text.slice(from, reference.start) }, { kind: 'skill', name: reference.name });
      from = reference.end;
    }
    pieces.push({ kind: 'text', text: text.slice(from) });
    return pieces.filter((piece) => piece.kind === 'skill' || piece.text !== '');
  }

  // pieces, with each skill their text names that skills has as a chip, and their chips as
  // they were, as the skills are read once the page has opened.
  static withChips(pieces: ChipPiece[], skills: SlashCommand[]): ChipPiece[] {
    return pieces.flatMap((piece) => (piece.kind === 'text' ? ChipPieces.fromText(piece.text, skills) : [piece]));
  }

  // The text that pieces make, as it's kept.
  static toText(pieces: ChipPiece[]): string {
    return pieces.map((piece) => (piece.kind === 'text' ? piece.text : `/${piece.name}`)).join('');
  }
}
