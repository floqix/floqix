// What a step makes of a turn's items, as every handler returns it: the item it adds, or none
// when it joined an earlier one.
import type { TurnItem } from '../turnItems';

export class TurnItemOutput {
  readonly item: TurnItem | undefined;

  constructor(item?: TurnItem) {
    this.item = item;
  }
}
