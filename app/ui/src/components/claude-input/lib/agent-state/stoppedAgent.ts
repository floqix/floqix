import type { AgentStateChoices } from './AgentStateChoices.ts';
import { AgentState } from './agentState.ts';

// A subagent that was stopped, by you or as the claude that ran it ended.
export class StoppedAgent extends AgentState {
  readonly label = 'Stopped';

  pick<T>(choices: AgentStateChoices<T>) {
    return choices.stopped;
  }
}
