// A step that a subagent took, which joins the subagent's call. One whose call isn't in the
// turn is left out.
import type { Step } from '@/lib/bridge';
import { TurnItemHandler } from '../turnItemHandler';
import type { TurnItemInput } from '../turnItemInput';
import { TurnItemOutput } from '../turnItemOutput';

export class SubagentStepTurnItemHandler extends TurnItemHandler<Step> {
  isMatch(given: TurnItemInput): given is TurnItemInput<Step> {
    return Boolean(given.step.parent);
  }

  handle(given: TurnItemInput<Step>) {
    const { step } = given;
    if (step.parent) given.agent(step.parent)?.steps.push(step);
    return new TurnItemOutput();
  }
}
