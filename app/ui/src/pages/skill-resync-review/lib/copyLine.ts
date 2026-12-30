import { CopyStates } from './copy-state/copyStates';
import type { CopyState } from './copy-state/copyState';
import type { HostCopies } from './interfaces/HostCopies';
import type { SkillCopy } from './interfaces/SkillCopy';

// The lines of the map from a skill to its projects: which copies are on which host, and how the
// line to each copy looks, by its state: whole while it's synced, dashed in orange or red while it
// isn't, blue while it's being copied, and dotted where the host is offline, so that the line says
// it without its colour too.
export class CopyLine {
  // Each host that has a copy, with its copies, the local machine first.
  static byHost(copies: SkillCopy[]): HostCopies[] {
    const hosts = [...new Set(copies.map((copy) => copy.project.host))].toSorted((a, b) => Number(b.local) - Number(a.local));
    return hosts.map((host) => ({ host, copies: copies.filter((copy) => copy.project.host === host) }));
  }

  static look(state: CopyState) {
    if (state === CopyStates.OFFLINE) return 'border-dotted border-status-quiet';
    if (state === CopyStates.COULDNT_SYNC) return 'border-dashed border-destructive';
    if (state === CopyStates.SYNCING) return 'border-solid border-working';
    return state.needsResync ? 'border-dashed border-warning' : 'border-solid border-timeline-line';
  }

  // The colour of the arrow at the line's end, which is the line's.
  static arrow(state: CopyState) {
    if (state === CopyStates.OFFLINE) return 'text-status-quiet';
    if (state === CopyStates.COULDNT_SYNC) return 'text-destructive';
    if (state === CopyStates.SYNCING) return 'text-working';
    return state.needsResync ? 'text-warning' : 'text-passive';
  }
}
