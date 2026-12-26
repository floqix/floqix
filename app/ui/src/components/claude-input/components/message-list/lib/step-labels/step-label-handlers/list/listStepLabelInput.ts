// The folder, or undefined for the one Claude works in.
import { StepLabelInput } from '../stepLabelInput.ts';

export class ListStepLabelInput extends StepLabelInput {
  readonly folder: string | undefined;

  constructor(given: StepLabelInput) {
    super(given.step);
    this.folder = ListStepLabelInput.isWorkingFolder(given.text('path')) ? undefined : given.text('path');
  }

  private static isWorkingFolder(path: string | undefined) {
    return path === '.' || path === './';
  }
}
