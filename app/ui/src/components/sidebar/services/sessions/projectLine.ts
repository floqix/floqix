import type { Tab } from '../../../../lib/bridge.ts';
import type { PositionInLine } from '../../../../lib/interfaces/PositionInLine.ts';
import { WaitingLine } from '../../../../lib/waitingLine.ts';

// The line that the sessions of a project with a limit on its concurrent sessions wait in for
// their turn to run, each a tab (tabs, in the sidebar's order), for the page to say where each
// is. Which of them runs next isn't up to the page: ConcurrencyManager, in the main process, sets
// that, by the same line. Its tests run it in Node, which finds our files by their paths, with .ts.
export class ProjectLine {
  // The line, the next to run first, and the most sessions the project runs at the same time,
  // left out for any number.
  private readonly line: Tab[];
  private readonly limit?: number;

  constructor(tabs: Tab[], limit?: number) {
    this.line = WaitingLine.inOrder(tabs.flatMap((tab) => (tab.waiting ? [{ ...tab.waiting, tab }] : []))).map(({ tab }) => tab);
    this.limit = limit;
  }

  // Where the session of tab, one of tabs, is in line, or undefined while it isn't in it.
  positionOf(tab: Tab) {
    if (!tab.waiting) return undefined;
    const { since, answered } = tab.waiting;
    const position: PositionInLine = { position: this.line.indexOf(tab) + 1, since, answered, limit: this.limit };
    return position;
  }
}
