import type { AgentState } from './agentState.ts';
import { FailedAgent } from './failedAgent.ts';
import { FinishedAgent } from './finishedAgent.ts';
import { StoppedAgent } from './stoppedAgent.ts';
import { WorkingAgent } from './workingAgent.ts';

// The states a subagent can be in (see AgentState), one of each, and the state claude's
// own text for it names, as a subagent's details keep it (see AgentDetails).
export class AgentStates {
  static readonly WORKING: AgentState = new WorkingAgent();
  static readonly FINISHED: AgentState = new FinishedAgent();
  static readonly FAILED: AgentState = new FailedAgent();
  static readonly STOPPED: AgentState = new StoppedAgent();

  // Each state, in the order the chat's map of its subagents counts them.
  static readonly ALL = [AgentStates.WORKING, AgentStates.FINISHED, AgentStates.FAILED, AgentStates.STOPPED];

  private static readonly BY_TEXT = new Map<string, AgentState>([
    ['working', AgentStates.WORKING],
    ['finished', AgentStates.FINISHED],
    ['failed', AgentStates.FAILED],
    ['stopped', AgentStates.STOPPED],
  ]);

  // The state that text names ('working', 'finished', 'failed' or 'stopped'), or
  // undefined for any other.
  static of(text = '') {
    return AgentStates.BY_TEXT.get(text);
  }
}
