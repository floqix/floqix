// The path of the file, or of the notebook, to change.
import { ToolCallInput } from '../toolCallInput.main.ts';

export class WriteToolCallInput extends ToolCallInput {
  readonly path: unknown;

  constructor(given: ToolCallInput) {
    super(given.kind, given.input);
    this.path = given.input.file_path ?? given.input.notebook_path;
  }
}
