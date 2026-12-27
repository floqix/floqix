import { ChipPiece } from './chipPiece.ts';

// A skill in a task's description, which its editor shows as a chip, by the skill's name
// (see ChipPiece).
export class SkillPiece extends ChipPiece {
  readonly name: string;

  constructor(name: string) {
    super();
    this.name = name;
  }

  toText() {
    return `/${this.name}`;
  }
}
