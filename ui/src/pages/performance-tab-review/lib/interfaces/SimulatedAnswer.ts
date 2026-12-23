import type { TokenCounts } from './TokenCounts.ts';

// One of Claude's answers in the demos' made-up chat (see PerformanceSimulation), a turn:
// its place in the chat (number), the first line of your message it answers (prompt), when
// it started and ended, in seconds since the chat opened (endedAt is undefined while
// Claude still works on it), how its time went, in seconds, on the model (claudeSeconds),
// on tools running (toolSeconds) and on waiting for you to allow one (waitSeconds), how
// many requests it made of the model, the tokens they used, what that would cost at API
// prices, in dollars, how many tool calls it made, and how busy the session's processes
// were at its busiest, as a share of the computer, in percent (peakCpu).
export interface SimulatedAnswer {
  number: number;
  prompt: string;
  startedAt: number;
  endedAt?: number;
  claudeSeconds: number;
  toolSeconds: number;
  waitSeconds: number;
  requests: number;
  tokens: TokenCounts;
  cost: number;
  toolCalls: number;
  peakCpu: number;
}
