import type { Tab } from './interfaces/Tab.ts';

// The state of a session, which its indicator shows (see StatusIndicator): Claude waits on
// you to allow or deny something, or to answer its questions (asking); the session waits
// its turn to run (waiting); Claude works in it (working); its latest answer is an error,
// whether you've opened it or not (failed); its latest answer is one you haven't opened
// (unread); or there's nothing new in it, its answer read or none yet (read).
export type SessionState = 'asking' | 'waiting' | 'working' | 'failed' | 'unread' | 'read';

// Which state a session is in, from what the app keeps of it (see Tab), so that all that
// shows a session goes by the same one. Its tests run it in Node, which finds our files by
// their paths, with .ts.
export class SessionStates {
  // The state of a session, where several may hold at once, such as Claude working in one
  // whose last answer you haven't opened: what it needs of you comes first, then what
  // Claude is doing in it, and then what came of it.
  static of({ asking, waiting, working, failed, unseen }: Pick<Tab, 'asking' | 'waiting' | 'working' | 'failed' | 'unseen'>): SessionState {
    if (asking) return 'asking';
    if (waiting) return 'waiting';
    if (working) return 'working';
    if (failed) return 'failed';
    return unseen ? 'unread' : 'read';
  }
}
