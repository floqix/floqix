// What a call that only looks at things did (see RunSummary): a kind for each, such as
// ReadExploration for a file read, each saying what a number of calls of its kind did.
export abstract class Exploration {
  // What count calls of this kind say together, such as "Read 3 files".
  abstract words(count: number): string;

  // count with the word for one or for many after it: "1 file", "3 files".
  protected static counted(count: number, one: string, many: string) {
    return `${count} ${count === 1 ? one : many}`;
  }
}
