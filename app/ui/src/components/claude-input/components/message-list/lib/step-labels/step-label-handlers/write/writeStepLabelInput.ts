// The file Claude changes, whether it's new, as claude says once it's done, and whether the
// tool writes the whole of it.
import { StepLabelInput } from '../stepLabelInput.ts';

export class WriteStepLabelInput extends StepLabelInput {
  readonly path: string | undefined;
  readonly added: boolean;
  readonly whole: boolean;

  constructor(given: StepLabelInput) {
    super(given.step);
    this.path = given.step.file?.path ?? given.text('file_path');
    this.added = given.step.file?.added === true;
    this.whole = given.step.tool === 'Write';
  }
}
