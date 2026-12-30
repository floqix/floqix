import { WifiOff } from '@mynaui/icons-react';
import type { ProjectCopy } from '../interfaces/ProjectCopy';
import { CopyState } from './copyState';

// The app can't reach the project's host, so it copies once the host is back. It isn't an error, so
// it's grey.
export class OfflineState extends CopyState {
  readonly label = 'Offline';
  readonly Icon = WifiOff;
  readonly iconTone = 'text-passive';

  note(copy: ProjectCopy) {
    return copy.syncedAt === undefined ? 'not copied yet' : `last synced ${CopyState.age(copy)}`;
  }
}
