import { ProblemCopyState } from './problemCopyState.ts';

// Yours can't be copied to any project as it is, such as a skill with too much in its folder, so a
// resync would do nothing for it until you've changed that.
export class UncopiableCopyState extends ProblemCopyState {
  readonly text = 'uncopiable';
  readonly label = "Can't be copied";
  override readonly labelTone = 'font-medium text-warning';
}
