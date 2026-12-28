import { SessionState } from './sessionState.ts';

// The session's latest answer is an error, whether you've opened it or not, and whatever
// works on in the background.
export class FailedState extends SessionState {
  readonly text = 'failed';
  readonly words = 'Stopped on an error';
}
