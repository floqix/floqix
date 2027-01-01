import { MeterTones } from '../../../../../../../common/lib/meter-tone/meterTones.ts';
import { CopyStates } from '../../../../../../../../lib/copy-state/copyStates.ts';
import type { ProjectCopy } from '../../../../../../../../lib/project-copies/interfaces/ProjectCopy.ts';
import { CopyFilter } from './copyFilter.ts';

// The projects that you've turned it off in (see ProjectPage).
export class OffFilter extends CopyFilter {
  readonly tone = MeterTones.PASSIVE;
  readonly label = 'off';

  matches({ state }: ProjectCopy) {
    return state === CopyStates.OFF;
  }
}
