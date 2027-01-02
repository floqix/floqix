// Runs in the main process (see the top of main.ts): what changes from one version of a text to
// another (see TextVersions), line by line, as a unified diff's hunks, as claude reports a change
// it has made.
import type { SequenceChange } from '../../../../sequence-diff/SequenceChange.ts';
import { SequenceDiff } from '../../../../sequence-diff/sequenceDiff.ts';
import type { TextVersions } from './interfaces/TextVersions.main.ts';

export class TextComparison {
  // How many unchanged lines a hunk has on each side of what changes, as claude's own have.
  private static readonly CONTEXT = 3;

  // How many lines may have moved for the two still to be matched up (see SequenceDiff). It takes a
  // few milliseconds, even then.
  private static readonly MOST_EDITS = 2000;

  // What a unified diff says after a last line that has no line break.
  private static readonly NO_LINE_BREAK = '\\ No newline at end of file';

  // The lines of each version, each with its line break, so a last line without one differs from
  // the same line with it.
  private readonly before: string[];
  private readonly after: string[];
  private readonly changes: SequenceChange[];
  // Whether only one of the two ends in a line break, which the lines then say.
  private readonly endsDiffer: boolean;

  constructor({ before, after }: TextVersions) {
    this.before = TextComparison.linesOf(before);
    this.after = TextComparison.linesOf(after);
    this.changes = SequenceDiff.changes(this.before, this.after, TextComparison.MOST_EDITS);
    this.endsDiffer = before !== '' && after !== '' && before.endsWith('\n') !== after.endsWith('\n');
  }

  additions() {
    return this.changes.reduce((sum, { newStart, newEnd }) => sum + newEnd - newStart, 0);
  }

  deletions() {
    return this.changes.reduce((sum, { start, end }) => sum + end - start, 0);
  }

  // The hunks' lines, each hunk after its header, but for a text that was empty, whose lines are
  // all added.
  patchLines() {
    return this.hunks().flatMap((changes) => this.linesOfHunk(changes));
  }

  // The changes by the hunk they're in: two are in one when the unchanged lines they'd each have
  // around them meet.
  private hunks() {
    const hunks: SequenceChange[][] = [];
    for (const change of this.changes) {
      const hunk = hunks.at(-1);
      const before = hunk?.at(-1);
      if (hunk && before && change.start - before.end <= 2 * TextComparison.CONTEXT) hunk.push(change);
      else hunks.push([change]);
    }
    return hunks;
  }

  // The lines of the hunk that changes are in, with its header.
  private linesOfHunk(changes: SequenceChange[]) {
    const first = changes[0];
    const last = changes[changes.length - 1];
    const start = Math.max(0, first.start - TextComparison.CONTEXT);
    const end = Math.min(this.before.length, last.end + TextComparison.CONTEXT);
    const header = TextComparison.header({ start, end, newStart: first.newStart - (first.start - start), newEnd: last.newEnd + (end - last.end) });

    const lines = changes.flatMap((change, index) => [
      ...this.marked(' ', this.before.slice(index === 0 ? start : changes[index - 1].end, change.start)),
      ...this.marked('-', this.before.slice(change.start, change.end)),
      ...this.marked('+', this.after.slice(change.newStart, change.newEnd)),
    ]);
    return [...(this.before.length === 0 ? [] : [header]), ...lines, ...this.marked(' ', this.before.slice(last.end, end))];
  }

  // A hunk's header, with where its lines are in each version, from 1, and how many. No lines are
  // said to be after the line before them.
  private static header({ start, end, newStart, newEnd }: SequenceChange) {
    const range = (from: number, to: number) => `${to > from ? from + 1 : from},${to - from}`;
    return `@@ -${range(start, end)} +${range(newStart, newEnd)} @@`;
  }

  // lines as a diff has them, each after indicator (' ', '-' or '+').
  private marked(indicator: string, lines: string[]) {
    return lines.flatMap((line) => {
      if (line.endsWith('\n')) return [`${indicator}${line.slice(0, -1)}`];
      return this.endsDiffer ? [`${indicator}${line}`, TextComparison.NO_LINE_BREAK] : [`${indicator}${line}`];
    });
  }

  private static linesOf(text: string) {
    return text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
  }
}
