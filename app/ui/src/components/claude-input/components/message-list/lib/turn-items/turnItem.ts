// What TurnItems.of makes of a turn's steps: a kind of item for each way the chat draws
// them, each kept by its key, which stays the same as more steps join it.
export abstract class TurnItem {
  readonly key: string;

  constructor(key: string) {
    this.key = key;
  }

  // Whether the item stays in view once its turn is done, rather than folding under
  // "Worked for" (see TurnItems.staysInView).
  abstract staysInView(): boolean;
}
