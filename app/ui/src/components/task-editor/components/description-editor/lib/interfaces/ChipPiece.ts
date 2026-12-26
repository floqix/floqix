// A piece of a task's description as its editor holds it (see ChipPieces): text, or a
// skill as a chip, by its name.
export type ChipPiece = { kind: 'text'; text: string } | { kind: 'skill'; name: string };
