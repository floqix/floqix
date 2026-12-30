import { WifiOff } from '@mynaui/icons-react';
import type { SkillCopy } from '../interfaces/SkillCopy';
import { CopyState } from './copyState';

// The app can't reach the project's host, so it can't tell how the copy is. It isn't an error, so
// it's grey.
export class OfflineState extends CopyState {
  readonly label = 'Offline';
  readonly Icon = WifiOff;
  readonly iconTone = 'text-passive';

  note(copy: SkillCopy) {
    return `last synced ${CopyState.age(copy)}`;
  }
}
