import { DangerCircle } from '@mynaui/icons-react';
import { CopyState } from './copyState';

// The last resync failed, with why.
export class CouldntSyncState extends CopyState {
  readonly label = "Couldn't sync";
  readonly Icon = DangerCircle;
  readonly iconTone = 'text-destructive';
  override readonly labelTone = 'font-medium text-destructive';
  override readonly separator = ': ';
  override readonly needsResync = true;
  override readonly action = 'Try again';
  override readonly reason = "Floqix can't write to its folder";

  note() {
    return this.reason;
  }
}
