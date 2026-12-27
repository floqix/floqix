// Which of Claude's steps start a subagent, for the conversation (see AgentStep); the
// subagents a chat has started, for its map of them (see AgentMap); and how many are
// at work, for the pill under its text box (see AgentsPill). The types come by their
// path rather than through @/, so the tests beside this file, which Node runs, can check
// them too.
import type { ChatMessage, Step, ToolStep } from '../../../lib/bridge.ts';
import { StepKinds } from '../../../lib/stepKinds.ts';
import type { Subagent } from './interfaces/Subagent.ts';
import type { SubagentSummary } from './interfaces/SubagentSummary.ts';
import type { AgentStateTable } from './interfaces/AgentStateTable.ts';

// A call that starts a subagent (see claudeSteps.main.ts). Saved before the app told
// these apart, one is a call to the Agent tool, or to Task as it was called before.
export type AgentCall = ToolStep & ({ kind: 'agent' } | { tool: 'Agent' | 'Task' });

// What a subagent is doing, as the Claude Code extension for VS Code names it.
export type AgentState = 'working' | 'finished' | 'failed' | 'stopped';

// The state of a chat's subagents as a whole, as the extension sums it up in its agents
// pill: 'running' while one works, or else 'failed' when one failed earlier in the
// conversation, or else 'idle'.
export type SubagentSummaryState = 'running' | 'failed' | 'idle';

export class Subagents {
  // Each state in words, as the extension says it.
  static readonly STATE_LABELS: AgentStateTable<string> = {
    working: 'Working',
    finished: 'Finished',
    failed: 'Failed',
    stopped: 'Stopped',
  };

  // Whether step is an AgentCall. Typed as exactly that, so a step it rejects can
  // still be any other tool call.
  static isAgentCall(step: Step): step is AgentCall {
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
    const said = call.agent?.state;
    if (said === 'finished' || said === 'failed' || said === 'stopped') return said;
    if (call.status === 'failed') return 'failed';
    if (call.status === 'stopped') return 'stopped';
    if (said === 'working' && call.agent?.background) return 'working';
    if (call.status === 'running' || said === 'working') return live ? 'working' : 'stopped';
    return 'finished';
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
  // way) and of the turn Claude is on (live: its steps so far, or null when it's on
  // none), the first started first.
  static ofChat(messages: ChatMessage[], live: Step[] | null): Subagent[] {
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
      if (!Subagents.isAgentCall(step)) continue;
      const subagent = { call: step, steps: [], parent: step.parent ?? null, live, state: Subagents.agentState(step, live) };
      byCall.set(step.id, subagent);
      subagents.push(subagent);
    }
    return subagents;
  }

  // How many of a chat's subagents (see ofChat) are at work, and their state as a whole:
  // undefined while the chat has started none. One you stopped didn't fail, as in the
  // extension.
  static summary(subagents: Subagent[]): SubagentSummary | undefined {
    if (subagents.length === 0) return undefined;
    const working = subagents.filter((subagent) => subagent.state === 'working').length;
    const failed = subagents.some((subagent) => subagent.state === 'failed');
    return { working, state: working > 0 ? 'running' : failed ? 'failed' : 'idle' };
  }
}
