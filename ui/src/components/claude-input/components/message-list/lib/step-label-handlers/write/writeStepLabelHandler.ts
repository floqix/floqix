// Names a change Claude makes to a file.
import { FileStepLabel } from '../fileStepLabel.ts';
import { StepLabelHandler } from '../stepLabelHandler.ts';
import type { StepLabelInput } from '../stepLabelInput.ts';
import { WriteStepLabelInput } from './writeStepLabelInput.ts';

export class WriteStepLabelHandler extends StepLabelHandler {
  isMatch(given: StepLabelInput) {
    return given.step.kind === 'write';
  }

  handle(given: StepLabelInput) {
    const input = new WriteStepLabelInput(given);
    if (input.added) return new FileStepLabel({ done: 'Created', live: 'Creating', icon: 'file-new' }, input.path);
    return new FileStepLabel({ done: 'Edited', live: input.whole ? 'Writing' : 'Editing', icon: 'write' }, input.path);
  }
}
