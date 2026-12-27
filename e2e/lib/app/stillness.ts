// Whether something has stopped changing, from looks at it one after another, such as
// screenshots of the page (see PageScreenshots) or where an element is (see
// PageElements): once the last few have been alike, as same compares them.
export class Stillness<T> {
  // How many looks in a row must be alike.
  private readonly looks: number;
  private readonly same: (one: T, other: T) => boolean;
  private last?: T;
  // How many looks in a row, up to the last, have been alike.
  private alike = 0;

  constructor(looks: number, same: (one: T, other: T) => boolean) {
    this.looks = looks;
    this.same = same;
  }

  // Takes in the next look.
  see(look: T) {
    this.alike = this.last !== undefined && this.same(this.last, look) ? this.alike + 1 : 1;
    this.last = look;
  }

  // Takes in a look at nothing, which is like no other look.
  forget() {
    this.alike = 1;
    this.last = undefined;
  }

  // Whether the last looks have been alike, as many as it takes.
  isStill() {
    return this.alike >= this.looks;
  }
}
