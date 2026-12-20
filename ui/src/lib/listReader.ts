// Reads a list, or a text's characters, in order: one item at a time, the items that pass
// a test, or past those before a point in a list kept in order. It keeps where it has got
// to, so the code that goes through the list, such as a skill's frontmatter read line by
// line (see SkillFolders), says what it reads rather than counting places.
export class ListReader<T> {
  private readonly items: ArrayLike<T>;
  // The place of the next item to read.
  private at: number;

  // A reader of items, from the start, or from the place from, such as 1 to read a quoted
  // string after its opening quote.
  constructor(items: ArrayLike<T>, from = 0) {
    this.items = items;
    this.at = from;
  }

  // Whether there's an item left to read.
  hasNext() {
    return this.at < this.items.length;
  }

  // The next item, which it reads past. There must be one (see hasNext).
  next(): T {
    const item = this.items[this.at];
    this.at += 1;
    return item;
  }

  // The next item, without reading past it, or undefined when none is left.
  peek(): T | undefined {
    return this.hasNext() ? this.items[this.at] : undefined;
  }

  // The items from here that pass test, up to the first that doesn't, or to the end, which
  // it reads past.
  nextWhile(test: (item: T) => boolean): T[] {
    const passed: T[] = [];
    while (this.hasNext() && test(this.items[this.at])) passed.push(this.next());
    return passed;
  }

  // Reads past the items from here that pass test, in a list kept in an order that puts
  // them all before those that don't, such as events in the order they ran, before a time.
  // It looks at only a few of them, as it halves the part it looks in at each step.
  skipSortedWhile(test: (item: T) => boolean) {
    let end = this.items.length;
    while (this.at < end) {
      const middle = (this.at + end) >> 1;
      if (test(this.items[middle])) this.at = middle + 1;
      else end = middle;
    }
  }
}
