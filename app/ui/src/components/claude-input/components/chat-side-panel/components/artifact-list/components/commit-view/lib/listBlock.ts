import { BodyBlock } from './bodyBlock.ts';

// A list in a commit's body: its items, each item's lines joined with spaces.
export class ListBlock extends BodyBlock {
  // A line that starts an item of a list: a dash, a star or a bullet, or a number with a
  // full stop or a bracket, then a space.
  private static readonly ITEM = /^\s*(?:[-*•]|\d+[.)])\s+/;

  readonly items: string[];

  constructor(items: string[]) {
    super();
    this.items = items;
  }

  // Whether line starts an item of a list.
  static startsItem(line: string) {
    return ListBlock.ITEM.test(line);
  }

  // The list that line, which starts an item, starts.
  static startingWith(line: string) {
    return new ListBlock([ListBlock.itemOf(line)]);
  }

  // A line that starts an item, or an indented line, which goes on with the last.
  takes(line: string) {
    return ListBlock.startsItem(line) || /^\s/.test(line);
  }

  add(line: string) {
    if (ListBlock.startsItem(line)) this.items.push(ListBlock.itemOf(line));
    else this.items[this.items.length - 1] += ` ${line.trim()}`;
  }

  private static itemOf(line: string) {
    return line.replace(ListBlock.ITEM, '').trim();
  }
}
