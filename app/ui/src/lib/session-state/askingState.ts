import { SessionState } from './sessionState.ts';

// Claude waits on you in the session, to allow or deny something, or to answer its
// questions.
export class AskingState extends SessionState {
  readonly text = 'asking';
  readonly words = 'Needs your input';
}
