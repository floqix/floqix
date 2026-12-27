// Names a search for files by their names.
import { StepLabel } from '../stepLabel.ts';
import { StepLabelHandler } from '../stepLabelHandler.ts';
import type { StepLabelInput } from '../stepLabelInput.ts';
import { GlobStepLabelInput } from './globStepLabelInput.ts';
import { FindStepIcon } from '../step-icon/findStepIcon.ts';

export class GlobStepLabelHandler extends StepLabelHandler {
  isMatch(given: StepLabelInput) {
    return given.step.tool === 'Glob';
  }

  handle(given: StepLabelInput) {
    const input = new GlobStepLabelInput(given);
    return new StepLabel({ done: 'Found files', live: 'Finding files', icon: new FindStepIcon() }, input.pattern);
  }
}
