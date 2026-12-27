// A file Claude changed, on its own, with its diff, which stays in view.
import type { ToolStep } from '@/lib/bridge';
import { TurnItem } from './turnItem';

export class WriteTurnItem extends TurnItem {
  readonly step: ToolStep;

  constructor(step: ToolStep) {
    super(step.id);
    this.step = step;
  }

  staysInView() {
    return true;
  }
}
