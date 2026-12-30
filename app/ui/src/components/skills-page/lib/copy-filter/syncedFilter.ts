import { MeterTones } from '../../../common/lib/meter-tone/meterTones.ts';
import { CopyStates } from '../copy-state/copyStates.ts';
import type { ProjectCopy } from '../ProjectCopy.ts';
import { CopyFilter } from './copyFilter.ts';

// The projects whose copy is the same as yours.
export class SyncedFilter extends CopyFilter {
  readonly tone = MeterTones.SUCCESS;
  readonly label = 'synced';

  matches({ state }: ProjectCopy) {
    return state === CopyStates.SYNCED;
  }
}
