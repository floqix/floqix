// A piece of a task's description as its editor holds it (see ChipPieces): text
// (TextPiece), or a skill as a chip, by its name (SkillPiece).
export abstract class ChipPiece {
  // The piece as the description's text keeps it, where a chip is its /name.
  abstract toText(): string;
}
