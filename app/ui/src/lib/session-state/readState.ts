import { SessionState } from './sessionState.ts';

// There's nothing new in the session: its answer is read, or there's none yet.
export class ReadState extends SessionState {
  readonly text = 'read';
  readonly words = 'Nothing new';
}
