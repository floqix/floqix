import { OutOfSyncState } from './outOfSyncState';

// The project has no copy, such as when it couldn't be made as the skill was added.
export class NoCopyState extends OutOfSyncState {
  override readonly reason = 'no copy there';

  note() {
    return this.reason;
  }
}
