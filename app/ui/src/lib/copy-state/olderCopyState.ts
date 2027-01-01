import { OutOfSyncCopyState } from './outOfSyncCopyState.ts';

// Yours has changed since Floqix made the copy, which when it was last synced says enough of.
export class OlderCopyState extends OutOfSyncCopyState {
  readonly text = 'older';
}
