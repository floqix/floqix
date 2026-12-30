import { CheckCircle } from '@mynaui/icons-react';
import type { SkillCopy } from '../interfaces/SkillCopy';
import { CopyState } from './copyState';

// The copy is the same as the skill, which needs nothing of you, so only its check has a colour.
export class SyncedState extends CopyState {
  readonly label = 'Synced';
  readonly Icon = CheckCircle;
  readonly iconTone = 'text-success';
  override readonly separator = ' ';

  note(copy: SkillCopy) {
    return CopyState.age(copy);
  }

  override alone(copy: SkillCopy) {
    return `${this.label} ${this.note(copy)}`;
  }
}
