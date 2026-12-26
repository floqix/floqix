// A range of a demo's description to select (start to end), asked for at a moment (at),
// so the same range can be asked for again, as option D asks when you click a skill.
export class TextSelection {
  readonly start: number;
  readonly end: number;
  readonly at: number;

  constructor(start: number, end: number) {
    this.start = start;
    this.end = end;
    this.at = performance.now();
  }
}
