import { MeterTones } from '@/components/common/lib/meter-tone/meterTones';
import { CopyStates } from '../copy-state/copyStates';
import type { SkillCopy } from '../interfaces/SkillCopy';
import { CopyFilter } from './copyFilter';

// The projects on a host that the app can't reach.
export class OfflineFilter extends CopyFilter {
  readonly label = 'Offline';
  readonly tone = MeterTones.PASSIVE;

  matches({ state }: SkillCopy) {
    return state === CopyStates.OFFLINE;
  }
}
