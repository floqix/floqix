import type { StatusMoves } from './StatusMoves.ts';

// What each event in a session that can move the status of the task it works on moves it
// to (see TaskEvent and TaskProgress), by the status it's at (see StatusMoves).
export interface TaskEventMoves {
  'picked-up': StatusMoves;
  'stopped-waiting': StatusMoves;
  message: StatusMoves;
  working: StatusMoves;
  asking: StatusMoves;
  done: StatusMoves;
  failed: StatusMoves;
}
