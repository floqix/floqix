// Which of Claude's steps start a subagent, for the conversation (see AgentStep); the
// subagents a chat has started, for its map of them (see AgentMap); and how many are
// at work, for the pill under its text box (see AgentsPill). The types come by their
// path rather than through @/, so the tests beside this file, which Node runs, can check
// them too.
import type { ChatMessage, Step, ToolStep } from '../../../lib/bridge.ts';
import { StepKinds } from '../../../lib/stepKinds.ts';
import type { AgentState } from './agent-state/agentState.ts';
import { AgentStates } from './agent-state/agentStates.ts';
import type { Subagent } from './interfaces/Subagent.ts';
import type { SubagentSummary } from './interfaces/SubagentSummary.ts';
import { SummaryStates } from './summary-state/summaryStates.ts';

export class Subagents {
  // Whether step is a call that starts a subagent (see claudeSteps.main.ts). Saved before
  // the app told these apart, one is a call to the Agent tool, or to Task as it was called
  // before.
  static isAgentCall(step: Step) {
    return StepKinds.isTool(step) && (step.kind === 'agent' || step.tool === 'Agent' || step.tool === 'Task');
  }

  // The state of the subagent an agent call started (call), in a turn that's under way
  // (live) or over. What claude last said of it comes first (see AgentDetails), as a
  // subagent in the background works on after its call returns; then its call's own: a
  // call you stopped stopped it, and one that failed, failed. While the turn is under way,
  // a subagent whose call runs, or that claude says still works, is at work. Once the turn
  // is over, only a subagent in the background still can be, for as long as claude says
  // it works: the chat hears of it after its turn (see 'background' in RunEvent), and one
  // it opens with that was at work when the conversation was saved is stopped (see
  // withBackgroundStopped), as the claude that ran it may have gone.
  static agentState(call: ToolStep, live: boolean): AgentState {
    const said = AgentStates.of(call.agent?.state);
    if (said && said !== AgentStates.WORKING) return said;
    if (call.status === 'failed') return AgentStates.FAILED;
    if (call.status === 'stopped') return AgentStates.STOPPED;
    if (said === AgentStates.WORKING && call.agent?.background) return AgentStates.WORKING;
    if (call.status === 'running' || said === AgentStates.WORKING) return live ? AgentStates.WORKING : AgentStates.STOPPED;
    return AgentStates.FINISHED;
  }

  // The conversation (messages) with the latest copy of each of these calls (calls, by
  // their IDs), a subagent's or a command's in the background, in place of the step with
  // its ID, in the answer that took it, as claude last said of it (see ClaudeInput). A
  // message none of them is in stays the same object, so the conversation doesn't draw
  // it again.
  static withLatestCalls(messages: ChatMessage[], calls: ReadonlyMap<string, ToolStep>): ChatMessage[] {
    if (calls.size === 0) return messages;
    return messages.map((message) => {
      if (message.role === 'user' || !message.steps || !message.steps.some((step) => calls.has(step.id))) return message;
      return { ...message, steps: message.steps.map((step) => calls.get(step.id) ?? step) };
    });
  }

  // The conversation (messages) as a chat opens with it: each subagent that was at work in
  // the background when it was saved is stopped, as the claude that ran it may have gone,
  // with the app that ran it. If it hasn't, the chat hears that the subagent still works
  // as it takes up its runs (see 'background' in RunEvent).
  static withBackgroundStopped(messages: ChatMessage[]): ChatMessage[] {
    const stopped = new Map<string, ToolStep>();
    for (const message of messages) {
      for (const step of message.steps ?? []) {
        if (!StepKinds.isTool(step) || !step.agent?.background || step.agent.state !== 'working') continue;
        const { activity: _activity, ...agent } = step.agent;
        stopped.set(step.id, { ...step, agent: { ...agent, state: 'stopped' } });
      }
    }
    return Subagents.withLatestCalls(messages, stopped);
  }

  // The subagents of a conversation (messages, each answer with the steps taken on the
  // way) and of the turn Claude is on (live: its steps so far, left out when it's on
  // none), the first started first.
  static ofChat(messages: ChatMessage[], live?: Step[]): Subagent[] {
    const answered = messages.flatMap((message) => (message.role === 'user' ? [] : Subagents.ofTurn(message.steps ?? [], false)));
    return live ? [...answered, ...Subagents.ofTurn(live, true)] : answered;
  }

  // The subagents a turn started (steps, the steps taken in it; live, whether Claude is
  // still on it), the first started first, each with the steps it took.
  private static ofTurn(steps: Step[], live: boolean): Subagent[] {
    const byCall = new Map<string, Subagent>();
    const subagents: Subagent[] = [];
    for (const step of steps) {
      if (step.parent) byCall.get(step.parent)?.steps.push(step);
      if (!StepKinds.isTool(step) || !Subagents.isAgentCall(step)) continue;
      const subagent: Subagent = { call: step, steps: [], ...(step.parent && { parent: step.parent }), live, state: Subagents.agentState(step, live) };
      byCall.set(step.id, subagent);
      subagents.push(subagent);
    }
    return subagents;
  }

  // How many of a chat's subagents (see ofChat) are at work, and their state as a whole:
  // undefined while the chat has started none. One you stopped didn't fail, as in the
  // extension.
  static summary(subagents: Subagent[]) {
    if (subagents.length === 0) return undefined;
    const working = subagents.filter((subagent) => subagent.state.isWorking()).length;
    const failed = subagents.some((subagent) => subagent.state.hasFailed());
    const summary: SubagentSummary = { working, state: SummaryStates.of(working, failed) };
    return summary;
  }
}
