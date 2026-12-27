// Names a search of files' contents.
import { StepLabel } from '../stepLabel.ts';
import { StepLabelHandler } from '../stepLabelHandler.ts';
import type { StepLabelInput } from '../stepLabelInput.ts';
import { GrepStepLabelInput } from './grepStepLabelInput.ts';
import { SearchStepIcon } from '../step-icon/searchStepIcon.ts';

export class GrepStepLabelHandler extends StepLabelHandler {
  isMatch(given: StepLabelInput) {
    return given.step.tool === 'Grep';
  }

  handle(given: StepLabelInput) {
    const input = new GrepStepLabelInput(given);
    if (!input.pattern) return new StepLabel({ done: 'Searched files', live: 'Searching files', icon: new SearchStepIcon() });
    return new StepLabel({ done: 'Searched for', live: 'Searching for', icon: new SearchStepIcon() }, input.pattern);
  }
}
