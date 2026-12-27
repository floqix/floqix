// The command to run, and the description Claude gave it.
import { ToolCallInput } from '../toolCallInput.main.ts';

export class CommandToolCallInput extends ToolCallInput {
  readonly command: string;
  readonly description: unknown;

  constructor(given: ToolCallInput) {
    super(given.kind, given.input);
    this.command = String(given.input.command ?? '');
    this.description = given.input.description;
  }
}
