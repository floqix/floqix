// Its imports come by their path rather than through @/, and with their extension, so the
// main process and the tests, which Node runs, can load it.
import type { WaitInLine } from './interfaces/WaitInLine.ts';

// The line that a project's sessions wait in for their turn to run, while it runs as many as it
// may. ConcurrencyManager, in the main process, takes the next from it, and the page says where
// each session is in it (see Sessions.positionInLineOf), so both go by the one order.
export class WaitingLine {
  // waits, those of a project's sessions, in the order they go: first come, first served, but those
  // with your answer go ahead of those with a message, as Claude has begun on what it asked. Two
  // that joined the line at the same time stay in the order they're given in.
  static inOrder<Wait extends WaitInLine>(waits: Wait[]) {
    return [...waits].sort((one, other) => Number(other.answered) - Number(one.answered) || one.since - other.since);
  }
}
