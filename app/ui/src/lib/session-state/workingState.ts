import { SessionState } from './sessionState.ts';

// Claude works in the session.
export class WorkingState extends SessionState {
  readonly text = 'working';
  readonly words = 'Working';
}
