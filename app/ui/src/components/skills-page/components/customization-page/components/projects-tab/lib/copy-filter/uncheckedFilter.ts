import { MeterTones } from '../../../../../../../common/lib/meter-tone/meterTones.ts';
import { CopyStates } from '../../../../../../../../lib/copy-state/copyStates.ts';
import type { ProjectCopy } from '../../../../../../../../lib/project-copies/interfaces/ProjectCopy.ts';
import { CopyFilter } from './copyFilter.ts';

// The projects that Floqix can't check the copy in though nothing is offline: the host server
// there is too old to say, or the project's folder isn't there.
export class UncheckedFilter extends CopyFilter {
  readonly tone = MeterTones.PASSIVE;
  readonly label = "can't be checked";

  matches({ state }: ProjectCopy) {
    return state === CopyStates.OUTDATED_HOST || state === CopyStates.NO_FOLDER;
  }
}
