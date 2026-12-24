import type { Tab } from '../../../../../../../lib/bridge.ts';
import { SessionStates, type SessionState } from '../../../../../../../lib/sessionStates.ts';
import { TimeAgo } from '../../../../../../../lib/timeAgo.ts';

// How the button that opens a task's session says what Claude is doing in it (see
// OpenSessionButton), for its tooltip and for screen readers, as its indicator shows it
// (see SessionStates). A session that waits its turn says where it is in line instead (see
// ConcurrencyLimitWords). Its tests run it in Node, which finds our files by their paths,
// with .ts.
export class SessionWords {
  private static readonly STATES: Record<SessionState, string> = {
    asking: 'Needs your input',
    waiting: 'Waiting its turn',
    working: 'Working',
    failed: 'Stopped on an error',
    unread: 'Unread answer',
    read: 'Nothing new',
  };

  // What Claude is doing in a session, in words that stay the same as time passes. One that
  // Claude hasn't been sent anything in yet, such as while its host is offline, hasn't
  // started.
  static of(session: Tab) {
    const state = SessionStates.of(session);
    return state === 'read' && session.lastMessageAt === undefined ? 'Not started yet' : SessionWords.STATES[state];
  }

  // The same, with how long Claude has been at work: age, how long ago you sent the last
  // message there, in ms.
  static withTime(session: Tab, age: number) {
    if (SessionStates.of(session) !== 'working') return SessionWords.of(session);
    return TimeAgo.terse(age) === 'now' ? 'Just started' : `Working for ${TimeAgo.terse(age)}`;
  }
}
