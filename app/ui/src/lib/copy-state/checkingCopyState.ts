import { CopyState } from './copyState.ts';

// A copy that the page hasn't heard of yet, as Floqix is still comparing it with yours.
export class CheckingCopyState extends CopyState {
  readonly text = 'checking';
  readonly label = 'Checking…';
  override readonly busy = true;

  override note() {
    return '';
  }
}
