import type { SkillCopy } from '../interfaces/SkillCopy';
import { CopyState } from './copyState';
import { OutOfSyncState } from './outOfSyncState';

// The skill has changed since the copy was made.
export class OlderCopyState extends OutOfSyncState {
  note(copy: SkillCopy) {
    return `last synced ${CopyState.age(copy)}`;
  }
}
