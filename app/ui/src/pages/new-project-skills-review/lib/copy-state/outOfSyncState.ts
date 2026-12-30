import { DangerTriangle } from '@mynaui/icons-react';
import type { ProjectCopy } from '../interfaces/ProjectCopy';
import { CopyState } from './copyState';

// The skill has changed since it was copied.
export class OutOfSyncState extends CopyState {
  readonly label = 'Out of sync';
  readonly Icon = DangerTriangle;
  readonly iconTone = 'text-warning';
  override readonly labelTone = 'font-medium text-warning';
  override readonly action = 'Resync';

  note(copy: ProjectCopy) {
    return `last synced ${CopyState.age(copy)}`;
  }
}
