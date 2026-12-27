// The shortest way to make one list into another by taking items out and putting others in, as Eugene
// W. Myers describes it in "An O(ND) Difference Algorithm and Its Variations" (1986). It tries with
// no edit, then with one, two and so on, so the more alike the lists are, the sooner it's done.
//
// Picture a grid with the one list along the top and the other down the side. A step to the right
// takes an item out, a step down puts one in, and where the two have the same item, a diagonal step
// keeps it at no cost. After each number of edits it knows, for each diagonal of the grid, how far to
// the right the best way there gets.
export class EditPath {
  private readonly before: readonly string[];
  private readonly after: readonly string[];
  // How far each diagonal got after each number of edits, from none: a diagonal by how many more
  // items its way has taken from before than from after, from all edits put in to all taken out,
  // of which only every other one can be reached.
  private readonly reached: Int32Array[] = [];

  private constructor(before: readonly string[], after: readonly string[]) {
    this.before = before;
    this.after = after;
  }

  // The items that before and after both keep, in order, each by its index in the one and in the
  // other; or none, when it takes more than mostEdits edits to get from the one to the other.
  static between(before: readonly string[], after: readonly string[], mostEdits: number): [number, number][] {
    const path = new EditPath(before, after);
    const edits = path.follow(mostEdits);
    return edits === undefined ? [] : path.kept(edits);
  }

  // Goes on, an edit at a time, until a way reaches the end of both lists, and says how many edits
  // it took, or undefined when that's more than most.
  private follow(most: number) {
    const last = this.before.length - this.after.length;
    for (let edits = 0; edits <= most; edits++) {
      this.reached.push(new Int32Array(edits + 1));
      for (let diagonal = -edits; diagonal <= edits; diagonal += 2) {
        const got = this.past(this.from(edits, diagonal).start, diagonal);
        this.reached[edits][EditPath.slot(edits, diagonal)] = got;
        if (diagonal === last && got >= this.before.length) return edits;
      }
    }
    return undefined;
  }

  // Where the way that gets furthest on diagonal with this many edits makes its last edit: on
  // which diagonal it was before (cameFrom), and where on this one that edit takes it (start).
  private from(edits: number, diagonal: number) {
    if (edits === 0) return { cameFrom: 0, start: 0 };
    const down = diagonal === -edits || (diagonal !== edits && this.reach(edits - 1, diagonal - 1) < this.reach(edits - 1, diagonal + 1));
    const cameFrom = down ? diagonal + 1 : diagonal - 1;
    return { cameFrom, start: this.reach(edits - 1, cameFrom) + (down ? 0 : 1) };
  }

  // How far a way that's at start on diagonal gets by keeping what the two have in common from there.
  private past(start: number, diagonal: number) {
    let at = start;
    while (at < this.before.length && at - diagonal < this.after.length && this.before[at] === this.after[at - diagonal]) at++;
    return at;
  }

  // The items kept on the way that took this many edits, read from its end back to its start.
  private kept(edits: number) {
    const kept: [number, number][] = [];
    let diagonal = this.before.length - this.after.length;
    for (let left = edits; left >= 0; left--) {
      const { cameFrom, start } = this.from(left, diagonal);
      for (let at = this.reach(left, diagonal) - 1; at >= start; at--) kept.push([at, at - diagonal]);
      diagonal = cameFrom;
    }
    return kept.reverse();
  }

  private reach(edits: number, diagonal: number) {
    return this.reached[edits][EditPath.slot(edits, diagonal)];
  }

  // Where diagonal is among those that this many edits can reach.
  private static slot(edits: number, diagonal: number) {
    return (diagonal + edits) / 2;
  }
}
