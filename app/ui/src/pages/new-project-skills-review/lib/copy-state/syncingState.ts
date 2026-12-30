import { Spinner } from '@mynaui/icons-react';
import { CopyState } from './copyState';

// It's being copied to the project.
export class SyncingState extends CopyState {
  readonly label = 'Syncing…';
  readonly Icon = Spinner;
  readonly iconTone = 'text-muted-foreground';
  override readonly busy = true;

  note() {
    return '';
  }
}
