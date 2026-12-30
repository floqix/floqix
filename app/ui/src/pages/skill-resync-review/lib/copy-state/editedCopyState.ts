import { OutOfSyncState } from './outOfSyncState';

// The copy was changed in the project, which a resync overwrites.
export class EditedCopyState extends OutOfSyncState {
  override readonly reason = 'changed in the project';

  note() {
    return this.reason;
  }
}
