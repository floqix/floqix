// The tool that runs the command, the description Claude gave it, and its first line.
import { ToolTitleInput } from '../toolTitleInput.ts';

export class CommandToolTitleInput extends ToolTitleInput {
  readonly tool: string;
  readonly description: string | undefined;
  readonly firstLine: string | undefined;

  constructor(given: ToolTitleInput) {
    super(given.step);
    this.tool = given.step.tool;
    this.description = given.text('description');
    this.firstLine = given.text('command')?.split(/\r?\n/)[0];
  }
}
