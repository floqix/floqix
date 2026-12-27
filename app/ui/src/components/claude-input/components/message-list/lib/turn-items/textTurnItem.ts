// A stretch of text Claude wrote, or a summary of its thinking, which folds once the turn
// is done.
import type { TextOrThinking } from './turnItems';
import { TurnItem } from './turnItem';

export class TextTurnItem extends TurnItem {
  readonly step: TextOrThinking;

  constructor(step: TextOrThinking) {
    super(step.id);
    this.step = step;
  }

  staysInView() {
    return false;
  }
}
