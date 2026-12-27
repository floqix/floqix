import { AgeWords } from './ageWords.ts';
import type { Tab } from './bridge.ts';
import { SessionStates } from './session-state/sessionStates.ts';

// What Claude is doing in a session, in words, as its indicator shows it (see
// SessionState, whose words each state has): for the button that opens a task's session (OpenSessionButton), in its
// tooltip and for screen readers, and for Claude, in the list of your sessions (see
// SessionFields in app-mcp-server/). A session that waits its turn says where it is in line
// instead (see ConcurrencyLimitWords), but to Claude. Its tests run it in Node, which finds
// our files by their paths, with .ts, as does the main process.
export class SessionWords {
  private static readonly NOT_STARTED = 'Not started yet';

  // All that a session may say of what Claude is doing in it (see of).
  static all() {
    return [...SessionStates.ALL.map((state) => state.words), SessionWords.NOT_STARTED];
  }

  // What Claude is doing in a session, in words that stay the same as time passes. One that
  // Claude hasn't been sent anything in yet, such as while its host is offline, hasn't
  // started.
  static of(session: Tab) {
    const state = SessionStates.of(session);
    return state === SessionStates.READ && session.lastMessageAt === undefined ? SessionWords.NOT_STARTED : state.words;
  }

  // The same, with how long Claude has been at work: age, how long ago you sent the last
  // message there, in ms.
  static withTime(session: Tab, age: number) {
    if (SessionStates.of(session) !== SessionStates.WORKING) return SessionWords.of(session);
    return AgeWords.terse(age) === 'now' ? 'Just started' : `Working for ${AgeWords.terse(age)}`;
  }
}
