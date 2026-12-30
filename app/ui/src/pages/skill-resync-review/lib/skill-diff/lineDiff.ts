// What changes from one text to another, line by line, as a unified diff's hunks with three
// unchanged lines around each change: the longest lines in common stay, and the rest go or come.
export class LineDiff {
  private static readonly CONTEXT = 3;

  // Every line of both texts, in order, each after its sign: a space, − or +.
  private readonly lines: string[] = [];

  constructor(before: string, after: string) {
    const [a, b] = [before.split('\n'), after.split('\n')];
    // How many lines a and b have in common from each pair of lines to their ends.
    const common = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
    for (const i of [...a.keys()].toReversed()) {
      for (const j of [...b.keys()].toReversed()) {
        common[i][j] = a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
      }
    }
    this.walk(a, b, common, 0, 0);
  }

  additions() {
    return this.lines.filter((line) => line.startsWith('+')).length;
  }

  deletions() {
    return this.lines.filter((line) => line.startsWith('-')).length;
  }

  lineCount() {
    return this.lines.length;
  }

  // The hunks, or '' where nothing changes.
  patch() {
    const near = this.lines.map((_, index) => this.lines.slice(Math.max(0, index - LineDiff.CONTEXT), index + LineDiff.CONTEXT + 1).some((line) => !line.startsWith(' ')));
    const starts = near.flatMap((shown, index) => (shown && !near[index - 1] ? [index] : []));
    return starts.map((start) => this.hunk(start, near.indexOf(false, start))).join('\n');
  }

  private hunk(start: number, end: number) {
    const lines = this.lines.slice(start, end === -1 ? undefined : end);
    const before = this.lines.slice(0, start);
    const range = (without: string) => `${before.filter((line) => !line.startsWith(without)).length + 1},${lines.filter((line) => !line.startsWith(without)).length}`;
    return [`@@ -${range('+')} +${range('-')} @@`, ...lines].join('\n');
  }

  private walk(a: string[], b: string[], common: number[][], i: number, j: number) {
    if (i === a.length && j === b.length) return;
    if (i < a.length && j < b.length && a[i] === b[j]) {
      this.lines.push(` ${a[i]}`);
      this.walk(a, b, common, i + 1, j + 1);
    } else if (j === b.length || (i < a.length && common[i + 1][j] >= common[i][j + 1])) {
      this.lines.push(`-${a[i]}`);
      this.walk(a, b, common, i + 1, j);
    } else {
      this.lines.push(`+${b[j]}`);
      this.walk(a, b, common, i, j + 1);
    }
  }
}
