import { Holdback } from './holdback.ts';

// A copy of the skill is in the list already, so Add leaves it out.
export class InListHoldback extends Holdback {
  override readonly note = 'In your list';

  override keepsOut() {
    return true;
  }
}
