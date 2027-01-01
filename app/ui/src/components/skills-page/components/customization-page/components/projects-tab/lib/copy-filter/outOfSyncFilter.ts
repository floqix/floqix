import { MeterTones } from '../../../../../../../common/lib/meter-tone/meterTones.ts';
import { CopyStates } from '../../../../../../../../lib/copy-state/copyStates.ts';
import type { ProjectCopy } from '../../../../../../../../lib/project-copies/interfaces/ProjectCopy.ts';
import { CopyFilter } from './copyFilter.ts';

// The projects that a resync would do something for, and those that are getting one, so that none
// leaves the group before it's done.
export class OutOfSyncFilter extends CopyFilter {
  readonly tone = MeterTones.WARNING;
  readonly label = 'out of sync';

  matches({ state }: ProjectCopy) {
    return state.needsResync || state === CopyStates.SYNCING;
  }
}
