import { Spinner } from '@mynaui/icons-react';
import { CopyState } from './copyState';

// The skill is being copied there.
export class SyncingState extends CopyState {
  readonly label = 'Syncing…';
  readonly Icon = Spinner;
  readonly iconTone = 'text-muted-foreground';
  override readonly busy = true;

  note() {
    return '';
  }
}
