// A call that asked you questions, on its own, which stays in view with your answers, as
// Claude went on from them.
import type { ToolStep } from '@/lib/bridge';
import { TurnItem } from './turnItem';

export class QuestionTurnItem extends TurnItem {
  readonly step: ToolStep;

  constructor(step: ToolStep) {
    super(step.id);
    this.step = step;
  }

  staysInView() {
    return true;
  }
}
