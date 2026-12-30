import { OutOfSyncCopyState } from './outOfSyncCopyState.ts';

// The project has no copy, as when someone deleted it there.
export class MissingCopyState extends OutOfSyncCopyState {
  readonly text = 'missing';

  override reason() {
    return 'no copy there';
  }
}
