// The ID of the command's task.
import { ControlRequestInput } from '../controlRequestInput.main.ts';

export class GetTaskOutputControlRequestInput extends ControlRequestInput {
  readonly taskId: string;

  constructor(given: ControlRequestInput) {
    super(given.id, given.request);
    this.taskId = given.request.task_id ?? '';
  }
}
