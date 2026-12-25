// The tool that changes the file, as the extension names it, and the file's path.
import { ToolTitleInput } from '../toolTitleInput.ts';

export class WriteToolTitleInput extends ToolTitleInput {
  readonly name: string;
  readonly path: string | undefined;

  constructor(given: ToolTitleInput) {
    super(given.step);
    this.name = given.step.tool === 'NotebookEdit' ? 'Edit Notebook Cell' : given.step.tool;
    this.path = given.step.file?.path ?? given.text('file_path');
  }
}
