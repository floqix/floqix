// Names a command by what Claude says it's for, which says more than the program it runs.
import { FilePaths } from '../../../../../../lib/filePaths.ts';
import { StepLabel } from '../stepLabel.ts';
import { StepLabelHandler } from '../stepLabelHandler.ts';
import type { StepLabelInput } from '../stepLabelInput.ts';
import { CommandStepLabelInput } from './commandStepLabelInput.ts';
import { RunStepIcon } from '../step-icon/runStepIcon.ts';

export class CommandStepLabelHandler extends StepLabelHandler {
  isMatch(given: StepLabelInput) {
    return given.step.kind === 'command';
  }

  handle(given: StepLabelInput) {
    const input = new CommandStepLabelInput(given);
    if (input.description) return new StepLabel({ done: input.description, live: input.description, icon: new RunStepIcon() });
    const program = input.command?.split(/\s+/)[0];
    if (!program) return new StepLabel({ done: 'Ran command', live: 'Running command', icon: new RunStepIcon() });
    return new StepLabel({ done: 'Ran', live: 'Running', icon: new RunStepIcon() }, FilePaths.fileBasename(program));
  }
}
