// Names a search of the web.
import { StepLabel } from '../stepLabel.ts';
import { StepLabelHandler } from '../stepLabelHandler.ts';
import type { StepLabelInput } from '../stepLabelInput.ts';
import { WebSearchStepLabelInput } from './webSearchStepLabelInput.ts';
import { WebStepIcon } from '../step-icon/webStepIcon.ts';

export class WebSearchStepLabelHandler extends StepLabelHandler {
  isMatch(given: StepLabelInput) {
    return given.step.tool === 'WebSearch';
  }

  handle(given: StepLabelInput) {
    const input = new WebSearchStepLabelInput(given);
    if (!input.query) return new StepLabel({ done: 'Searched the web', live: 'Searching the web', icon: new WebStepIcon() });
    return new StepLabel({ done: 'Searched the web for', live: 'Searching the web for', icon: new WebStepIcon() }, input.query);
  }
}
