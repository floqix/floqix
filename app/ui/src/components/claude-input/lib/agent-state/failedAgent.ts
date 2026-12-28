import type { AgentStateChoices } from './AgentStateChoices.ts';
import { AgentState } from './agentState.ts';

// A subagent that failed.
export class FailedAgent extends AgentState {
  readonly label = 'Failed';

  pick<T>(choices: AgentStateChoices<T>) {
    return choices.failed;
  }
}
