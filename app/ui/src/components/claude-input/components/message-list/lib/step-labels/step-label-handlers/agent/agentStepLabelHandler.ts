// Names a subagent by what Claude started it for.
import { StepLabel } from '../stepLabel.ts';
import { StepLabelHandler } from '../stepLabelHandler.ts';
import type { StepLabelInput } from '../stepLabelInput.ts';
import { AgentStepLabelInput } from './agentStepLabelInput.ts';
import { ToolStepIcon } from '../step-icon/toolStepIcon.ts';

export class AgentStepLabelHandler extends StepLabelHandler {
  isMatch(given: StepLabelInput) {
    return given.step.tool === 'Agent' || given.step.tool === 'Task';
  }

  handle(given: StepLabelInput) {
    const input = new AgentStepLabelInput(given);
    if (!input.description) return new StepLabel({ done: 'Ran a subagent', live: 'Running a subagent', icon: new ToolStepIcon() });
    return new StepLabel({ done: input.description, live: input.description, icon: new ToolStepIcon() });
  }
}
