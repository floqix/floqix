import { CheckCircle } from '@mynaui/icons-react';
import type { ProjectCopy } from '../interfaces/ProjectCopy';
import { CopyState } from './copyState';

// The copy is the same as what it was copied from.
export class SyncedState extends CopyState {
  readonly label = 'Synced';
  readonly Icon = CheckCircle;
  readonly iconTone = 'text-success';
  override readonly separator = ' ';

  note(copy: ProjectCopy) {
    return CopyState.age(copy);
  }
}
