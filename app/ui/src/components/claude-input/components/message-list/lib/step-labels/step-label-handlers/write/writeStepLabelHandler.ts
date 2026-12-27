// Names a change Claude makes to a file.
import { FileStepLabel } from '../fileStepLabel.ts';
import { StepLabelHandler } from '../stepLabelHandler.ts';
import type { StepLabelInput } from '../stepLabelInput.ts';
import { WriteStepLabelInput } from './writeStepLabelInput.ts';
import { NewFileStepIcon } from '../step-icon/newFileStepIcon.ts';
import { WriteStepIcon } from '../step-icon/writeStepIcon.ts';

export class WriteStepLabelHandler extends StepLabelHandler {
  isMatch(given: StepLabelInput) {
    return given.step.kind === 'write';
  }

  handle(given: StepLabelInput) {
    const input = new WriteStepLabelInput(given);
    if (input.added) return new FileStepLabel({ done: 'Created', live: 'Creating', icon: new NewFileStepIcon() }, input.path);
    return new FileStepLabel({ done: 'Edited', live: input.whole ? 'Writing' : 'Editing', icon: new WriteStepIcon() }, input.path);
  }
}
