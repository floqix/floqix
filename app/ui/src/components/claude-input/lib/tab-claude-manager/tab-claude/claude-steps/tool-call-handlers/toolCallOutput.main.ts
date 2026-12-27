import type { ToolInput } from '../../../../../../../lib/interfaces/ToolInput.ts';

// What a call's step keeps of what Claude called the tool with, as every handler of a call
// returns it.
export class ToolCallOutput {
  readonly input: ToolInput;

  constructor(input: ToolInput) {
    this.input = input;
  }
}
