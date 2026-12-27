// A call that starts a subagent, which the steps it takes join.
import { Subagents, type AgentCall } from '@/components/claude-input/lib/subagents';
import { AgentTurnItem } from '../../agentTurnItem';
import { TurnItemHandler } from '../turnItemHandler';
import type { TurnItemInput } from '../turnItemInput';
import { TurnItemOutput } from '../turnItemOutput';

export class AgentTurnItemHandler extends TurnItemHandler<AgentCall> {
  isMatch(given: TurnItemInput): given is TurnItemInput<AgentCall> {
    return !given.step.parent && Subagents.isAgentCall(given.step);
  }

  handle(given: TurnItemInput<AgentCall>) {
    return new TurnItemOutput(new AgentTurnItem(given.step));
  }
}
