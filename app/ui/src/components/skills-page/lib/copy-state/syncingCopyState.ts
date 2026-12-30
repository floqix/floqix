import { CopyState } from './copyState.ts';

// Yours is being copied there, as you asked.
export class SyncingCopyState extends CopyState {
  readonly text = 'syncing';
  readonly label = 'Syncing…';
  override readonly busy = true;

  override note() {
    return '';
  }
}
