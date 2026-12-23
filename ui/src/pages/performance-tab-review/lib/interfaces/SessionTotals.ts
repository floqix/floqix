import type { TokenCounts } from './TokenCounts.ts';

// The demos' made-up session so far, all its answers together (see SimulatedAnswer): how
// long the chat has been open (openSeconds), how long Claude worked, and how that went on
// the model, on tools and on waiting for you, in seconds; how many answers and requests
// of the model; the tokens they used, and what that would cost at API prices, in dollars;
// and how many tool calls Claude made, and how many of them failed.
export interface SessionTotals {
  openSeconds: number;
  workingSeconds: number;
  claudeSeconds: number;
  toolSeconds: number;
  waitSeconds: number;
  answers: number;
  requests: number;
  tokens: TokenCounts;
  cost: number;
  toolCalls: number;
  failedCalls: number;
}
