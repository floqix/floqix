import { ProblemCopyState } from './problemCopyState.ts';

// A copy that Floqix couldn't sync the last time it tried, or couldn't check, with why.
export class FailedCopyState extends ProblemCopyState {
  readonly text = 'failed';
  readonly label = "Couldn't sync";
  override readonly labelTone = 'font-medium text-destructive';
  override readonly needsResync = true;
  override readonly action = 'Try again';
}
