// Answers with what a command in the background printed, when the mock's script says (see
// MockScript).
import type { BackgroundOutputs } from '../../interfaces/BackgroundOutputs.main.ts';
import { ControlRequestHandler } from '../controlRequestHandler.main.ts';
import type { ControlRequestInput } from '../controlRequestInput.main.ts';
import { ControlRequestOutput } from '../controlRequestOutput.main.ts';
import { GetTaskOutputControlRequestInput } from './getTaskOutputControlRequestInput.main.ts';

export class GetTaskOutputControlRequestHandler extends ControlRequestHandler {
  private readonly outputs: BackgroundOutputs;

  constructor(outputs: BackgroundOutputs) {
    super();
    this.outputs = outputs;
  }

  isMatch(given: ControlRequestInput) {
    const { subtype, task_id: taskId } = given.request;
    return subtype === 'get_task_output' && taskId !== undefined && Object.hasOwn(this.outputs, taskId);
  }

  handle(given: ControlRequestInput) {
    const output = this.outputs[new GetTaskOutputControlRequestInput(given).taskId];
    return new ControlRequestOutput({ output, total_bytes: Buffer.byteLength(output), truncated: false });
  }
}
