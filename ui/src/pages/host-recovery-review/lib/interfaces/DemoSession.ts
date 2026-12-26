import type { DemoTurn } from './DemoTurn.ts';

// A session on a demo's host (see DemoSessionList), with its turns, the last of which is where
// it is now.
export interface DemoSession {
  id: number;
  title: string;
  turns: DemoTurn[];
  unread: boolean;
}
