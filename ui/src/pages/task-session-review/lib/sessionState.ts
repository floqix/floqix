import { TimeAgo } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/message-age/lib/timeAgo';
import type { DemoSession } from './interfaces/DemoSession';

// What a session shows in the sidebar, as StatusIndicator picks it.
type State = 'asking' | 'failed' | 'unread' | 'working' | 'read';

// Where a session stands, for the options' cells: in words, for a tooltip and a screen
// reader (inWords); as what Claude is doing in it, or did last (activity); and which come
// first when the table is sorted by session (compare).
export class SessionState {
  // The states as the table sorts them: what waits on you, then what's at work, then
  // what you've read.
  private static readonly ORDER: State[] = ['asking', 'failed', 'unread', 'working', 'read'];

  // The session's state, such as "Working for 4m", age being how long ago you sent its
  // last message, in ms.
  static inWords(session: DemoSession, age: number) {
    switch (SessionState.of(session)) {
      case 'asking':
        return 'Needs your permission';
      case 'failed':
        return 'Stopped on an error';
      case 'unread':
        return 'Unread answer';
      case 'working':
        return TimeAgo.terse(age) === 'now' ? 'Just started' : `Working for ${TimeAgo.terse(age)}`;
      case 'read':
        return 'Nothing new';
    }
  }

  // What Claude is doing in the session, such as "Editing parser.ts", what it asks of you,
  // or how long ago it answered (sinceAnswer, in ms).
  static activity(session: DemoSession, sinceAnswer: number) {
    switch (SessionState.of(session)) {
      case 'asking':
        return `Asks to run ${session.command}`;
      case 'failed':
        return 'Stopped on an error';
      case 'working':
        return session.step ?? 'Starting';
      case 'unread':
      case 'read':
        return `Answered ${TimeAgo.inWords(sinceAnswer)}`;
    }
  }

  // Whether the session waits on you, as what its row in the sidebar stands out for does:
  // an answer you haven't opened, or a question for you.
  static needsYou(session: DemoSession) {
    return Boolean(session.unseen || session.asking);
  }

  // For sorting tasks by their sessions, those in no session last.
  static compare(first: DemoSession | undefined, second: DemoSession | undefined) {
    return SessionState.position(first) - SessionState.position(second);
  }

  private static position(session: DemoSession | undefined) {
    return session ? SessionState.ORDER.indexOf(SessionState.of(session)) : SessionState.ORDER.length;
  }

  private static of({ asking, working, failed, unseen }: DemoSession): State {
    if (asking) return 'asking';
    if (working) return 'working';
    if (failed) return 'failed';
    return unseen ? 'unread' : 'read';
  }
}
