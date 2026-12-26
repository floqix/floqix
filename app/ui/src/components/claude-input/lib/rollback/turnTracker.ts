// The types come by their path rather than through @/, so the tests beside this file,
// which Node runs, can check them too.
import type { ChatMessage } from '../../../../lib/bridge.ts';

// Keeps track of a conversation's turns as its answers are read in order, for
// Rollback.points (see rollback.ts beside this file): each answer ends a turn, the
// messages after the answer before it up to and including it, the first turn from the
// conversation's start.
export class TurnTracker {
  // Where the turn under way starts in the conversation.
  private start = 0;
  // The answer before it, or none before the first.
  private before: ChatMessage | undefined;

  // Ends the turn under way with answer, at index in the conversation, and starts the
  // next one after it. Gives where the turn started (start), and the answer before it
  // (before), if there is one.
  end(answer: ChatMessage, index: number) {
    const turn = { start: this.start, before: this.before };
    this.start = index + 1;
    this.before = answer;
    return turn;
  }
}
