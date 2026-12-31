import type { WaitInLine } from './WaitInLine.ts';

// A session that waits its turn to run (see WaitInLine), by the ID of its tab (tabId), as the
// main process tells the page of it.
export interface SessionWait extends WaitInLine {
  tabId: number;
}
