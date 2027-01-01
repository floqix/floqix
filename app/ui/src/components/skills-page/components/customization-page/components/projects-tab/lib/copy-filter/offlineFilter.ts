import { MeterTones } from '../../../../../../../common/lib/meter-tone/meterTones.ts';
import { CopyStates } from '../../../../../../../../lib/copy-state/copyStates.ts';
import type { ProjectCopy } from '../../../../../../../../lib/project-copies/interfaces/ProjectCopy.ts';
import { CopyFilter } from './copyFilter.ts';

// The projects in a container or on an SSH host that Floqix can't reach.
export class OfflineFilter extends CopyFilter {
  readonly tone = MeterTones.PASSIVE;
  readonly label = 'offline';

  matches({ state }: ProjectCopy) {
    return state === CopyStates.OFFLINE;
  }
}
