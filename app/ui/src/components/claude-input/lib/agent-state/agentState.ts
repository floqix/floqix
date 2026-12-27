import type { AgentStateChoices } from './AgentStateChoices.ts';

// What a subagent is doing, as the Claude Code extension for VS Code names it: working,
// finished, failed or stopped, a class for each, which AgentStates has one of each of.
export abstract class AgentState {
  // The state in words, as the extension says it, such as "Working".
  abstract readonly label: string;

  // The value of choices for this state.
  abstract pick<T>(choices: AgentStateChoices<T>): T;

  isWorking() {
    return this.pick({ working: true, finished: false, failed: false, stopped: false });
  }

  hasFinished() {
    return this.pick({ working: false, finished: true, failed: false, stopped: false });
  }

  hasFailed() {
    return this.pick({ working: false, finished: false, failed: true, stopped: false });
  }
}
