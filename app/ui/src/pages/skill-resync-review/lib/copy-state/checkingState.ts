import { Spinner } from '@mynaui/icons-react';
import { CopyState } from './copyState';

// The app is comparing the copy with the skill.
export class CheckingState extends CopyState {
  readonly label = 'Checking…';
  readonly Icon = Spinner;
  readonly iconTone = 'text-muted-foreground';
  override readonly busy = true;

  note() {
    return '';
  }
}
