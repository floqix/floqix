import type { AgentStateChoices } from './AgentStateChoices.ts';
import { AgentState } from './agentState.ts';

// A subagent at work.
export class WorkingAgent extends AgentState {
  readonly label = 'Working';

  pick<T>(choices: AgentStateChoices<T>) {
    return choices.working;
  }
}
