import { BodyBlock } from './bodyBlock.ts';

// The trailers at the end of a commit's body, such as Co-Authored-By, each on its own line.
// They're a part of the body of their own, between blank lines, so no line goes on with
// them.
export class TrailersBlock extends BodyBlock {
  readonly lines: string[];

  constructor(lines: string[]) {
    super();
    this.lines = lines;
  }

  takes() {
    return false;
  }

  add() {}
}
