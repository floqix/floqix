import type { Project, Task } from '../../../../lib/bridge.ts';
import type { SessionState } from '../../../../lib/session-state/sessionState.ts';
import { SessionStates } from '../../../../lib/session-state/sessionStates.ts';
import { TaskColumn } from '../taskColumn.ts';
import type { SessionOf } from '../taskRows.ts';

// The column of the sessions that picked the tasks up, which sorts them by the state of
// each one's session: what waits on you, then what Claude works on, then what waits its
// turn, then what has nothing new, and after those the tasks whose session was deleted,
// and last those that never had one.
export class SessionColumn extends TaskColumn {
  readonly key = 'session';
  readonly label = 'Session';

  // The states of a session in the order the column sorts them.
  private static readonly SESSION_STATES: SessionState[] = [
    SessionStates.ASKING,
    SessionStates.FAILED,
    SessionStates.UNREAD,
    SessionStates.WORKING,
    SessionStates.WAITING,
    SessionStates.READ,
  ];

  compare(a: Task, b: Task, _projects: Project[], sessionOf: SessionOf) {
    return SessionColumn.place(a, sessionOf) - SessionColumn.place(b, sessionOf);
  }

  // Where a task comes: where its session's state does in SESSION_STATES, or after them
  // all while no session works on it, one whose session was deleted before one that never
  // had any.
  private static place(task: Task, sessionOf: SessionOf) {
    const session = sessionOf(task);
    if (session) return SessionColumn.SESSION_STATES.indexOf(SessionStates.of(session));
    return SessionColumn.SESSION_STATES.length + (task.sessionDeleted ? 0 : 1);
  }
}
