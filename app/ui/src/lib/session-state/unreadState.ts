import { SessionState } from './sessionState.ts';

// The session's latest answer is one you haven't opened.
export class UnreadState extends SessionState {
  readonly text = 'unread';
  readonly words = 'Unread answer';
}
