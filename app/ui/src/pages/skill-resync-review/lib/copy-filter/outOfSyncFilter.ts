import { MeterTones } from '@/components/common/lib/meter-tone/meterTones';
import type { SkillCopy } from '../interfaces/SkillCopy';
import { CopyFilter } from './copyFilter';

// The projects that need a resync, or are getting one.
export class OutOfSyncFilter extends CopyFilter {
  readonly label = 'Out of sync';
  readonly tone = MeterTones.WARNING;

  matches({ state }: SkillCopy) {
    return state.needsResync || state.busy;
  }
}
