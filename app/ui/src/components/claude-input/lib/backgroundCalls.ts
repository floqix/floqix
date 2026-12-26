// Its imports come by their path rather than through @/, and with their extension, so the
// tests beside this file, which Node runs, can load it.
import type { ToolStep } from '../../../lib/bridge.ts';

// The calls of a chat's earlier answers whose subagents or commands are still at work in
// the background, by their IDs, each as claude last said of it (see updateBackgroundCall
// in ClaudeInput.tsx).
export class BackgroundCalls {
  // Whether claude says the subagent or command a call started (call) is at work.
  static isAtWork(call: ToolStep) {
    return call.agent?.state === 'working' || call.background?.state === 'running';
  }

  // The calls at work (calls) with call as claude says of it now: there while it's at
  // work, and gone once it has ended. The same map for a call that has ended and isn't in
  // it, so the chat doesn't draw again for nothing.
  static withCall(calls: ReadonlyMap<string, ToolStep>, call: ToolStep): ReadonlyMap<string, ToolStep> {
    const atWork = BackgroundCalls.isAtWork(call);
    if (!atWork && !calls.has(call.id)) return calls;
    const next = new Map(calls);
    if (atWork) next.set(call.id, call);
    else next.delete(call.id);
    return next;
  }
}
