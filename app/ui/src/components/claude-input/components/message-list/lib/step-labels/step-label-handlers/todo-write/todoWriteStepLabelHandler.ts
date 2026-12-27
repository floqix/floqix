// Names an update of Claude's todos.
import { StepLabel } from '../stepLabel.ts';
import { StepLabelHandler } from '../stepLabelHandler.ts';
import type { StepLabelInput } from '../stepLabelInput.ts';
import { TodosStepIcon } from '../step-icon/todosStepIcon.ts';

export class TodoWriteStepLabelHandler extends StepLabelHandler {
  isMatch(given: StepLabelInput) {
    return given.step.tool === 'TodoWrite';
  }

  handle() {
    return new StepLabel({ done: 'Updated todos', live: 'Updating todos', icon: new TodosStepIcon() });
  }
}
