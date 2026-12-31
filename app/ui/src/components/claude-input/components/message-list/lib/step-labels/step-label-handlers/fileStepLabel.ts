// The name of a tool call that acted on a file or a folder (path), which it shows by its last
// part, with the whole path when that's not all of it.
import { FilePaths } from '../../../../../lib/filePaths.ts';
import type { StepIcon } from './step-icon/stepIcon.ts';
import { StepLabel } from './stepLabel.ts';

export class FileStepLabel extends StepLabel {
  constructor(words: { done: string; live: string; icon: StepIcon }, path?: string) {
    const name = path && FilePaths.fileBasename(path);
    super(words, name || undefined, name && name !== path ? path : undefined);
  }
}
