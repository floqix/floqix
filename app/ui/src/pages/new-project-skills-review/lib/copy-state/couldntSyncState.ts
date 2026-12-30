import { DangerCircle } from '@mynaui/icons-react';
import { CopyState } from './copyState';

// The last try at copying it failed, with why.
export class CouldntSyncState extends CopyState {
  readonly label = "Couldn't sync";
  readonly Icon = DangerCircle;
  readonly iconTone = 'text-destructive';
  override readonly labelTone = 'font-medium text-destructive';
  override readonly separator = ': ';
  override readonly action = 'Try again';

  note() {
    return "Floqix can't write to its folder";
  }
}
