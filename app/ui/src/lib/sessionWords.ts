import { AgeWords } from './ageWords.ts';
import type { Tab } from './bridge.ts';
import type { SessionStatesWords } from './interfaces/SessionStatesWords.ts';
import { SessionStates } from './sessionStates.ts';

// What Claude is doing in a session, in words, as its indicator shows it (see
// SessionStates): for the button that opens a task's session (OpenSessionButton), in its
// tooltip and for screen readers, and for Claude, in the list of your sessions (see
// SessionFields in app-mcp-server/). A session that waits its turn says where it is in line
// instead (see ConcurrencyLimitWords), but to Claude. Its tests run it in Node, which finds
// our files by their paths, with .ts, as does the main process.
export class SessionWords {
  private static readonly STATES: SessionStatesWords = {
    asking: 'Needs your input',
    waiting: 'Waiting its turn',
    working: 'Working',
    failed: 'Stopped on an error',
    unread: 'Unread answer',
    read: 'Nothing new',
  };
  private static readonly NOT_STARTED = 'Not started yet';

  // All that a session may say of what Claude is doing in it (see of).
  static all() {
    const { asking, waiting, working, failed, unread, read } = SessionWords.STATES;
    return [asking, waiting, working, failed, unread, read, SessionWords.NOT_STARTED];
  }

  // What Claude is doing in a session, in words that stay the same as time passes. One that
  // Claude hasn't been sent anything in yet, such as while its host is offline, hasn't
  // started.
  static of(session: Tab) {
    const state = SessionStates.of(session);
    return state === 'read' && session.lastMessageAt === undefined ? SessionWords.NOT_STARTED : SessionWords.STATES[state];
  }

  // The same, with how long Claude has been at work: age, how long ago you sent the last
  // message there, in ms.
  static withTime(session: Tab, age: number) {
    if (SessionStates.of(session) !== 'working') return SessionWords.of(session);
    return AgeWords.terse(age) === 'now' ? 'Just started' : `Working for ${AgeWords.terse(age)}`;
  }
}
