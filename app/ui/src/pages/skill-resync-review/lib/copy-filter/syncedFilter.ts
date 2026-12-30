import { MeterTones } from '@/components/common/lib/meter-tone/meterTones';
import { CopyStates } from '../copy-state/copyStates';
import type { SkillCopy } from '../interfaces/SkillCopy';
import { CopyFilter } from './copyFilter';

// The projects whose copy is the same as the skill.
export class SyncedFilter extends CopyFilter {
  readonly label = 'Synced';
  readonly tone = MeterTones.SUCCESS;

  matches({ state }: SkillCopy) {
    return state === CopyStates.SYNCED;
  }
}
