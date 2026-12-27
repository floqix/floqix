import type { AgentStateChoices } from './AgentStateChoices.ts';
import { AgentState } from './agentState.ts';

// A subagent that has finished its work.
export class FinishedAgent extends AgentState {
  readonly label = 'Finished';

  pick<T>(choices: AgentStateChoices<T>) {
    return choices.finished;
  }
}
