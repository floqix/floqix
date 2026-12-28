import type { SessionActivity } from '../interfaces/SessionActivity.ts';
import { AskingState } from './askingState.ts';
import { FailedState } from './failedState.ts';
import { ReadState } from './readState.ts';
import type { SessionState } from './sessionState.ts';
import { UnreadState } from './unreadState.ts';
import { WaitingState } from './waitingState.ts';
import { WorkingState } from './workingState.ts';

// Every state a session can be in (see SessionState), and which one a session is in, from
// what the app keeps of it (see Tab), so that all that shows a session goes by the same
// one. Its tests run it in Node, which finds our files by their paths, with .ts.
export class SessionStates {
  static readonly ASKING = new AskingState();
  static readonly WAITING = new WaitingState();
  static readonly WORKING = new WorkingState();
  static readonly FAILED = new FailedState();
  static readonly UNREAD = new UnreadState();
  static readonly READ = new ReadState();
  static readonly ALL: readonly SessionState[] = [
    SessionStates.ASKING,
    SessionStates.WAITING,
    SessionStates.WORKING,
    SessionStates.FAILED,
    SessionStates.UNREAD,
    SessionStates.READ,
  ];

  // The state of a session, where several may hold at once, such as Claude working in one
  // whose last answer you haven't opened: what it needs of you comes first, then what
  // Claude is doing in it, and then what came of it. As the user asked, a command or
  // subagent that works on in the background keeps a session at work, but never hides that
  // it stopped on an error: Claude may not go on there until you pick it up, as when what
  // works on is a dev server, which never ends.
  static of({ asking, waiting, working, hasBackgroundWork, failed, unseen }: SessionActivity): SessionState {
    if (asking) return SessionStates.ASKING;
    if (waiting) return SessionStates.WAITING;
    if (working) return SessionStates.WORKING;
    if (failed) return SessionStates.FAILED;
    if (hasBackgroundWork) return SessionStates.WORKING;
    return unseen ? SessionStates.UNREAD : SessionStates.READ;
  }
}
