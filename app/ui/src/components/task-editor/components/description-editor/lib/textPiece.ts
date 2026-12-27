import { ChipPiece } from './chipPiece.ts';

// Text in a task's description, as its editor holds it (see ChipPiece).
export class TextPiece extends ChipPiece {
  readonly text: string;

  constructor(text: string) {
    super();
    this.text = text;
  }

  toText() {
    return this.text;
  }
}
