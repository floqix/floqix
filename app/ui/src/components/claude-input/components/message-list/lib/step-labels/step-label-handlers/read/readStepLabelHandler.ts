// Names a file Claude reads.
import { FileStepLabel } from '../fileStepLabel.ts';
import { StepLabel } from '../stepLabel.ts';
import { StepLabelHandler } from '../stepLabelHandler.ts';
import type { StepLabelInput } from '../stepLabelInput.ts';
import { ReadStepLabelInput } from './readStepLabelInput.ts';
import { ReadStepIcon } from '../step-icon/readStepIcon.ts';

export class ReadStepLabelHandler extends StepLabelHandler {
  isMatch(given: StepLabelInput) {
    return given.step.tool === 'Read';
  }

  handle(given: StepLabelInput) {
    const input = new ReadStepLabelInput(given);
    if (!input.file) return new StepLabel({ done: 'Read file', live: 'Reading file', icon: new ReadStepIcon() });
    return new FileStepLabel({ done: 'Read', live: 'Reading', icon: new ReadStepIcon() }, input.file);
  }
}
