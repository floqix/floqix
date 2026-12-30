import type { ProjectCopy } from '../ProjectCopy.ts';
import { CopyState } from './copyState.ts';

// A copy that Floqix couldn't sync the last time it tried, or couldn't check, with why.
export class FailedCopyState extends CopyState {
  readonly text = 'failed';
  readonly label = "Couldn't sync";
  override readonly labelTone = 'font-medium text-destructive';
  override readonly separator = ': ';
  override readonly needsResync = true;
  override readonly action = 'Try again';

  override reason({ problem = '' }: ProjectCopy) {
    return problem;
  }
}
