// Any other tool call, which joins the run of them just before it, or else starts one.
import { BackgroundCommands } from '@/components/claude-input/lib/backgroundCommands';
import { Subagents } from '@/components/claude-input/lib/subagents';
import type { ToolStep } from '@/lib/bridge';
import { RunTurnItem } from '../../runTurnItem';
import { StepKinds } from '@/lib/stepKinds';
import { TurnItemHandler } from '../turnItemHandler';
import type { TurnItemInput } from '../turnItemInput';
import { TurnItemOutput } from '../turnItemOutput';

export class RunTurnItemHandler extends TurnItemHandler<ToolStep> {
  isMatch(given: TurnItemInput): given is TurnItemInput<ToolStep> {
    const { step } = given;
    if (step.parent || !StepKinds.isTool(step) || step.kind === 'write' || step.kind === 'question') return false;
    return !Subagents.isAgentCall(step) && !BackgroundCommands.isBackgroundCommandCall(step);
  }

  handle(given: TurnItemInput<ToolStep>) {
    const { step } = given;
    const previous = given.previous();
    if (!(previous instanceof RunTurnItem)) return new TurnItemOutput(new RunTurnItem(step));
    previous.steps.push(step);
    return new TurnItemOutput();
  }
}
