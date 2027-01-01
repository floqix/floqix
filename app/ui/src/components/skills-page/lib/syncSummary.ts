import type { CopyState } from '../../../lib/copy-state/copyState.ts';
import { CopyStates } from '../../../lib/copy-state/copyStates.ts';
import type { ProjectCopy } from '../../../lib/project-copies/interfaces/ProjectCopy.ts';

// How the copies of one thing you've added are, taken together, in a few words, for its row in the
// list, and for the Projects tab of its page. It says what needs you first, such as "4 out of sync",
// and how many are synced only once nothing does. While it may still find something that needs you,
// as some of the copies are being checked, it says nothing, and so it does with no projects. It
// leaves out the projects you've turned it off in, and says that it's off once that's all of them.
export class SyncSummary {
  // What it says, or '' for nothing, and the state whose icon and colour go with that.
  readonly words: string;
  readonly state: CopyState;

  // The copies in the projects that it's on in.
  private readonly copies: ProjectCopy[];

  constructor(copies: ProjectCopy[]) {
    this.copies = copies.filter(({ state }) => state !== CopyStates.OFF);
    const { words, state } = copies.length > 0 && this.copies.length === 0 ? SyncSummary.inOneState(CopyStates.OFF) : this.verdict();
    this.words = words;
    this.state = state;
  }

  // Whether it says something that needs you: a copy that a resync would put right, or that
  // Floqix can't copy it at all.
  needsYou() {
    return this.count(CopyStates.UNCOPIABLE) > 0 || this.due() > 0;
  }

  private verdict() {
    const [failed, synced, due] = [this.count(CopyStates.FAILED), this.count(CopyStates.SYNCED), this.due()];
    if (this.count(CopyStates.UNCOPIABLE) > 0) return SyncSummary.inOneState(CopyStates.UNCOPIABLE);
    if (this.count(CopyStates.SYNCING) > 0) return SyncSummary.inOneState(CopyStates.SYNCING);
    if (failed > 0) return { words: `${failed} couldn't sync`, state: CopyStates.FAILED };
    if (due > 0) return { words: `${due} out of sync`, state: CopyStates.OLDER };
    if (this.copies.length === 0 || this.count(CopyStates.CHECKING) > 0) return { words: '', state: CopyStates.CHECKING };
    if (synced === this.copies.length) return SyncSummary.inOneState(CopyStates.SYNCED);
    if (synced > 0) return { words: `${synced} of ${this.copies.length} synced`, state: CopyStates.SYNCED };
    // None can be told, all for the same reason, or for several.
    const [{ state }] = this.copies;
    return SyncSummary.inOneState(this.count(state) === this.copies.length ? state : CopyStates.OUTDATED_HOST);
  }

  // How many of the copies are in state.
  private count(state: CopyState) {
    return this.copies.filter((copy) => copy.state === state).length;
  }

  // How many of them a resync would do something for.
  private due() {
    return this.copies.filter(({ state }) => state.needsResync).length;
  }

  // What it says where state's own words say it.
  private static inOneState(state: CopyState) {
    return { words: state.label, state };
  }
}
