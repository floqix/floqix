// Names a search for tools, or the tools it loads.
import { StepLabel } from '../stepLabel.ts';
import { StepLabelHandler } from '../stepLabelHandler.ts';
import type { StepLabelInput } from '../stepLabelInput.ts';
import { ToolSearchStepLabelInput } from './toolSearchStepLabelInput.ts';
import { ToolStepIcon } from '../step-icon/toolStepIcon.ts';

export class ToolSearchStepLabelHandler extends StepLabelHandler {
  isMatch(given: StepLabelInput) {
    return given.step.tool === 'ToolSearch';
  }

  handle(given: StepLabelInput) {
    const input = new ToolSearchStepLabelInput(given);
    if (input.names.length > 0) return new StepLabel({ done: 'Loaded tools', live: 'Loading tools', icon: new ToolStepIcon() }, input.names.join(', '));
    return new StepLabel({ done: 'Searched tools', live: 'Searching tools', icon: new ToolStepIcon() }, input.query);
  }
}
