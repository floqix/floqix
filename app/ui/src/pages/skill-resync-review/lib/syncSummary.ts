import type { SkillCopy } from './interfaces/SkillCopy';
import { CopyStates } from './copy-state/copyStates';

// How a skill's copies are, taken together: how many are in each state, and what the skill's row
// in the list says of them, which is the worst of it, as Fleet does for several clusters.
export class SyncSummary {
  private readonly copies: SkillCopy[];

  constructor(copies: SkillCopy[]) {
    this.copies = copies;
  }

  total() {
    return this.copies.length;
  }

  // The copies that a resync would do something for.
  due() {
    return this.copies.filter((copy) => copy.state.needsResync);
  }

  synced() {
    return this.copies.filter((copy) => copy.state === CopyStates.SYNCED);
  }

  offline() {
    return this.copies.filter((copy) => copy.state === CopyStates.OFFLINE);
  }

  failed() {
    return this.copies.filter((copy) => copy.state === CopyStates.COULDNT_SYNC);
  }

  underWay() {
    return this.copies.filter((copy) => copy.state.busy);
  }

  busy() {
    return this.underWay().length > 0;
  }

  // The state that the row goes by: what's going on, then what failed, then what's out of sync.
  state() {
    if (this.busy()) return this.underWay()[0].state;
    if (this.failed().length > 0) return CopyStates.COULDNT_SYNC;
    if (this.due().length > 0) return CopyStates.OLDER;
    return CopyStates.SYNCED;
  }

  // What the row says: nothing while there are no projects.
  text() {
    if (this.total() === 0) return '';
    if (this.busy()) return this.state().label;
    if (this.failed().length > 0) return `${this.failed().length} couldn't sync`;
    if (this.due().length > 0) return `${this.due().length} out of sync`;
    if (this.synced().length < this.total()) return `${this.synced().length} of ${this.total()} synced`;
    return 'Synced';
  }
}
