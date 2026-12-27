// A call that starts a subagent, which the steps it takes join.
import { Subagents } from '@/components/claude-input/lib/subagents';
import type { ToolStep } from '@/lib/bridge';
import { AgentTurnItem } from '../../agentTurnItem';
import { TurnItemHandler } from '../turnItemHandler';
import type { TurnItemInput } from '../turnItemInput';
import { TurnItemOutput } from '../turnItemOutput';

export class AgentTurnItemHandler extends TurnItemHandler<ToolStep> {
  isMatch(given: TurnItemInput): given is TurnItemInput<ToolStep> {
    return !given.step.parent && Subagents.isAgentCall(given.step);
  }

  handle(given: TurnItemInput<ToolStep>) {
    return new TurnItemOutput(new AgentTurnItem(given.step));
  }
}
