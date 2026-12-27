// A subagent's call, which the steps it takes join as they come (see TurnItems.of), and
// which stays in view with them.
import type { Step, ToolStep } from '@/lib/bridge';
import { TurnItem } from './turnItem';

export class AgentTurnItem extends TurnItem {
  readonly step: ToolStep;
  readonly steps: Step[] = [];

  constructor(step: ToolStep) {
    super(step.id);
    this.step = step;
  }

  staysInView() {
    return true;
  }
}
