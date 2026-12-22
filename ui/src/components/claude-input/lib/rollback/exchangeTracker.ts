// The types come by their path rather than through @/, so the tests beside this file,
// which Node runs, can check them too.
import type { ChatMessage } from '../../../../lib/bridge.ts';

// Keeps track of a conversation's exchanges as its answers are read in order, for
// Rollback.points (see rollback.ts beside this file): each answer ends an exchange, the
// messages after the answer before it up to and including it, the first exchange from
// the conversation's start.
export class ExchangeTracker {
  // Where the exchange under way starts in the conversation.
  private start = 0;
  // The answer before it, or none before the first.
  private before: ChatMessage | undefined;

  // Ends the exchange under way with answer, at index in the conversation, and starts the
  // next one after it. Gives where the exchange started (start), and the answer before it
  // (before), if there is one.
  end(answer: ChatMessage, index: number) {
    const exchange = { start: this.start, before: this.before };
    this.start = index + 1;
    this.before = answer;
    return exchange;
  }
}
