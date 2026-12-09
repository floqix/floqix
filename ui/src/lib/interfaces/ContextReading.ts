// How full a conversation's context window was after a turn, in tokens (see contextOf in
// ContextMeter.main.ts).
export interface ContextReading {
  used: number;
  window: number;
}
