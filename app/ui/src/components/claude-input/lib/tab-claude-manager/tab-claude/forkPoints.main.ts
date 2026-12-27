// Runs in the main process (see the top of main.ts): where each answer in a run of a chat
// can be forked, for TabClaude (tabClaude.main.ts). It needs nothing of Electron's, so the
// tests beside it can load it.
import type { ForkPoint } from '../../../../../lib/bridge.ts';
import type { StreamMessage } from '../../../../../lib/claude-client/interfaces/StreamMessage.main.ts';

// Follows where each answer in a run can be forked (see ForkPoint), from what claude
// prints (read each message, as ClaudeSteps in claudeSteps.main.ts does), in the
// session's own conversation, not a subagent's. A reply is forked at the last entry
// Claude wrote for it: claude prints each block of Claude's message, such as its thinking
// and then its text, as a message of its own, each an entry with its own ID, so it's the
// last that ends the reply. A turn that ended without a reply (unfinished) is forked at
// the last entry of all, whatever Claude got to do: one you stopped, which claude ends
// with an entry of its own that says you interrupted it, even when Claude had written
// nothing yet, so the fork knows it was stopped; and one that went wrong, which the
// conversation goes on from as it was left. take(sessionId, unfinished) gives the
// answer's fork point, in the session with that ID, once claude has answered, and starts
// over for the next answer; it gives undefined when there's no entry to fork at, such as
// for a slash command's answer, or a turn claude couldn't start.
//
// One ForkPoints follows one run of claude.
export class ForkPoints {
  // The last entry Claude wrote for the answer under way, and the last entry of all.
  private written: string | undefined;
  private last: string | undefined;

  read(message: StreamMessage) {
    if (message.parent_tool_use_id || !message.uuid) return;
    if (message.type === 'assistant') this.written = message.uuid;
    if (message.type === 'assistant' || message.type === 'user') this.last = message.uuid;
  }

  take(sessionId: string | undefined, unfinished = false): ForkPoint | undefined {
    const at = unfinished ? this.last : this.written;
    this.written = undefined;
    this.last = undefined;
    return sessionId && at ? { sessionId, at } : undefined;
  }
}
