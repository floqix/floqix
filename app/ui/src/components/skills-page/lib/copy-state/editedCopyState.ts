import { OutOfSyncCopyState } from './outOfSyncCopyState.ts';

// The copy was changed in the project, which a resync overwrites.
export class EditedCopyState extends OutOfSyncCopyState {
  readonly text = 'edited';

  override reason() {
    return 'changed in the project';
  }
}
