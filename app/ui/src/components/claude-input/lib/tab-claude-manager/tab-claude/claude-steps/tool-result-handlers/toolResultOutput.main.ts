// What a tool's result changes on its call's step (changes), as every handler of one returns
// it, and the ID of the task that the call goes on as in the background, when it does.
import type { ToolStep } from '../../../../../../../lib/bridge.ts';

export class ToolResultOutput {
  readonly changes: Partial<ToolStep>;
  readonly taskId: string | undefined;

  constructor(changes: Partial<ToolStep>, taskId?: string) {
    this.changes = changes;
    this.taskId = taskId;
  }
}
