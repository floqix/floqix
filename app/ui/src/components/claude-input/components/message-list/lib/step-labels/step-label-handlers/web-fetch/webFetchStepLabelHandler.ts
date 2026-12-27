// Names a page Claude fetches by the site it's on.
import { StepLabel } from '../stepLabel.ts';
import { StepLabelHandler } from '../stepLabelHandler.ts';
import type { StepLabelInput } from '../stepLabelInput.ts';
import { WebFetchStepLabelInput } from './webFetchStepLabelInput.ts';
import { WebStepIcon } from '../step-icon/webStepIcon.ts';

export class WebFetchStepLabelHandler extends StepLabelHandler {
  isMatch(given: StepLabelInput) {
    return given.step.tool === 'WebFetch';
  }

  handle(given: StepLabelInput) {
    const input = new WebFetchStepLabelInput(given);
    return new StepLabel({ done: 'Fetched', live: 'Fetching', icon: new WebStepIcon() }, input.site || 'URL', input.url);
  }
}
