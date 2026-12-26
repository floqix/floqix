// What differs between two lists, such as the lines of two versions of a file, or the words of two
// versions of a line: the fewest items to take out of the one, and to put in, to get the other.
//
// Two versions of something are mostly the same, so it looks only at what's between the first item
// that differs and the last, and there only at the items that are in both, as any other can't be
// matched. That leaves the search for the shortest way from the one to the other (see EditPath)
// next to nothing to do, even in a file of thousands of lines changed in hundreds of places.
import { EditPath } from './editPath.ts';
import type { SequenceChange } from './SequenceChange.ts';

export class SequenceDiff {
  // Where after differs from before, in order. When the two are so unlike that it would take more
  // than mostEdits items moved to match them up, everything from the first that differs to the
  // last is one change.
  static changes(before: readonly string[], after: readonly string[], mostEdits: number): SequenceChange[] {
    const start = SequenceDiff.commonStart(before, after);
    const end = SequenceDiff.commonEnd(before, after, start);
    const last = { at: before.length - end, newAt: after.length - end };

    const changes: SequenceChange[] = [];
    let next = { at: start, newAt: start };
    for (const kept of [...SequenceDiff.keptBetween(before, after, start, last, mostEdits), last]) {
      if (kept.at > next.at || kept.newAt > next.newAt) changes.push({ start: next.at, end: kept.at, newStart: next.newAt, newEnd: kept.newAt });
      next = { at: kept.at + 1, newAt: kept.newAt + 1 };
    }
    return changes;
  }

  // The items that both lists keep between start and last, each by where it is in the one (at) and
  // in the other (newAt).
  private static keptBetween(before: readonly string[], after: readonly string[], start: number, last: { at: number; newAt: number }, mostEdits: number) {
    const shared = SequenceDiff.indexesOf(before, start, last.at, new Set(after.slice(start, last.newAt)));
    const newShared = SequenceDiff.indexesOf(after, start, last.newAt, new Set(before.slice(start, last.at)));
    const path = EditPath.between(
      shared.map((index) => before[index]),
      newShared.map((index) => after[index]),
      mostEdits,
    );
    return path.map(([at, newAt]) => ({ at: shared[at], newAt: newShared[newAt] }));
  }

  // The indexes, from start up to end, of the items of list that others has too.
  private static indexesOf(list: readonly string[], start: number, end: number, others: Set<string>) {
    return Array.from({ length: end - start }, (_, index) => start + index).filter((index) => others.has(list[index]));
  }

  // How many items the two start with in common.
  private static commonStart(before: readonly string[], after: readonly string[]) {
    const differs = before.findIndex((item, index) => item !== after[index]);
    return differs === -1 ? before.length : differs;
  }

  // How many items the two end with in common, after the first start of each.
  private static commonEnd(before: readonly string[], after: readonly string[], start: number) {
    const most = Math.min(before.length, after.length) - start;
    const differs = Array.from({ length: most }, (_, back) => back + 1).find((back) => before[before.length - back] !== after[after.length - back]);
    return differs === undefined ? most : differs - 1;
  }
}
