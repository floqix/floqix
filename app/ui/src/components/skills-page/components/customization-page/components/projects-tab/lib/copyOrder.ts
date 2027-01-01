import { useRef } from 'react';
import type { CopyState } from '../../../../../../../lib/copy-state/copyState.ts';
import { CopyStates } from '../../../../../../../lib/copy-state/copyStates.ts';
import type { ProjectCopy } from '../../../../../../../lib/project-copies/interfaces/ProjectCopy.ts';

// The order that the table of a page's Projects tab has the projects in: first those that need a
// resync, then those that don't, and last those that Floqix can't tell of, such as one on a host
// that's offline, each in the order that you have your projects in. A project keeps its position
// for as long as the page is open, so that none moves away under your pointer as it's synced.
export class CopyOrder {
  // Which of the three each project was in once that was first known, from 0, by the project's ID.
  private readonly ranks = new Map<number, number>();

  // The order of the table that calls it, made once for it.
  static useCopyOrder() {
    const made = useRef<CopyOrder>(null);
    made.current ??= new CopyOrder();
    return made.current;
  }

  // copies, which come in the order of your projects, in the table's order.
  sorted(copies: ProjectCopy[]) {
    for (const { project, state } of copies) {
      if (!state.busy && !this.ranks.has(project.id)) this.ranks.set(project.id, CopyOrder.rankOf(state));
    }
    return copies.toSorted((a, b) => this.rankIn(a) - this.rankIn(b));
  }

  // One that nothing is known of yet stays among those that need nothing, in the middle.
  private rankIn({ project }: ProjectCopy) {
    return this.ranks.get(project.id) ?? CopyOrder.rankOf(CopyStates.SYNCED);
  }

  private static rankOf(state: CopyState) {
    if (state.needsResync) return 0;
    return state === CopyStates.SYNCED ? 1 : 2;
  }
}
