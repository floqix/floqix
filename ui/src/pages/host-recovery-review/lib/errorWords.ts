import { DemoWords } from './demoWords';
import type { DemoTurn } from './interfaces/DemoTurn';
import type { HostWords } from './interfaces/HostWords';

// What the demos show of what went wrong, as claude or the app says it.
export class ErrorWords {
  // Why a stopped turn (turn) stopped: claude's own words for a rejected sign-in, as the chat
  // shows them today, or that what runs Claude there stopped.
  static ofTurn(turn: DemoTurn, words: HostWords) {
    if (turn.why === 'sign-in') return 'Failed to authenticate. API Error: 401 OAuth access token is invalid.';
    return `${DemoWords.theRunner(words)} stopped before Claude had finished.`;
  }

  // Why Claude couldn't sign in there.
  static ofSignIn({ signInFrom }: HostWords) {
    return `It can't reach platform.claude.com from ${signInFrom}.`;
  }
}
