import type { Task } from '../../../../../lib/bridge.ts';

// What one event in a session moves the status of the task it works on to, by the status
// the task is at, for those it moves (see TaskProgress). A status it leaves as it is has
// none.
export interface StatusMoves {
  none?: Task['status'];
  todo?: Task['status'];
  doing?: Task['status'];
  blocked?: Task['status'];
  input?: Task['status'];
  review?: Task['status'];
  done?: Task['status'];
}
