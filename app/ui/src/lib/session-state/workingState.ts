import { SessionState } from './sessionState.ts';

// Claude works in the session, or a command or subagent it started works on in the
// background of its answer.
export class WorkingState extends SessionState {
  readonly text = 'working';
  readonly words = 'Working';
}
