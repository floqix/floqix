import { SessionState } from './sessionState.ts';

// The session waits its turn to run, as its project runs as many as it may (see
// ConcurrencyManager).
export class WaitingState extends SessionState {
  readonly text = 'waiting';
  readonly words = 'Waiting its turn';
}
