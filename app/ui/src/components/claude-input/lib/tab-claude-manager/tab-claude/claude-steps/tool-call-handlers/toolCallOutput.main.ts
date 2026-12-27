// What a call's step keeps of what Claude called the tool with, as every handler of a call
// returns it.
export class ToolCallOutput {
  readonly input: Record<string, unknown>;

  constructor(input: Record<string, unknown>) {
    this.input = input;
  }
}
