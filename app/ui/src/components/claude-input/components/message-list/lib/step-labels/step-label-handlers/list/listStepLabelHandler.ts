// Names a folder whose files Claude lists.
import { FileStepLabel } from '../fileStepLabel.ts';
import { StepLabel } from '../stepLabel.ts';
import { StepLabelHandler } from '../stepLabelHandler.ts';
import type { StepLabelInput } from '../stepLabelInput.ts';
import { ListStepLabelInput } from './listStepLabelInput.ts';
import { ListStepIcon } from '../step-icon/listStepIcon.ts';

export class ListStepLabelHandler extends StepLabelHandler {
  isMatch(given: StepLabelInput) {
    return given.step.tool === 'LS';
  }

  handle(given: StepLabelInput) {
    const input = new ListStepLabelInput(given);
    if (!input.folder) return new StepLabel({ done: 'Listed files', live: 'Listing files', icon: new ListStepIcon() });
    return new FileStepLabel({ done: 'Listed', live: 'Listing', icon: new ListStepIcon() }, input.folder);
  }
}
