// A stretch of text Claude wrote, or a summary of its thinking, which folds once the turn
// is done.
import type { WrittenStep } from '@/lib/bridge';
import { TurnItem } from './turnItem';

export class TextTurnItem extends TurnItem {
  readonly step: WrittenStep;

  constructor(step: WrittenStep) {
    super(step.id);
    this.step = step;
  }

  staysInView() {
    return false;
  }
}
