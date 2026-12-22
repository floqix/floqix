// The tries left at something that's tried again until it works, such as asking Docker
// whether a command has ended, for the loop that tries it to stop when none is left. It
// keeps how many are left, so the loop needn't count them.
export class TriesLeft {
  private left: number;

  // count tries, none of them taken yet.
  constructor(count: number) {
    this.left = count;
  }

  // Takes one of the tries, and says whether there was one left to take.
  takeOne() {
    if (this.left <= 0) return false;
    this.left -= 1;
    return true;
  }
}
