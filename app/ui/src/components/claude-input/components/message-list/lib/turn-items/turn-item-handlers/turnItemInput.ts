// A step of a turn, as every handler gets it, typed as the kind of step that the handler
// takes (Taken), with the turn's items so far, which it may join.
import type { Step } from '@/lib/bridge';
import { AgentTurnItem } from '../agentTurnItem';
import type { TurnItem } from '../turnItem';

export class TurnItemInput<Taken extends Step = Step> {
  readonly step: Taken;
  private readonly items: readonly TurnItem[];

  constructor(step: Taken, items: readonly TurnItem[]) {
    this.step = step;
    this.items = items;
  }

  // The item just before the step, if any.
  previous() {
    return this.items.at(-1);
  }

  // The subagent that the call with the ID id started, if it's one of the turn's.
  agent(id: string) {
    return this.items.findLast((item): item is AgentTurnItem => item instanceof AgentTurnItem && item.key === id);
  }
}
