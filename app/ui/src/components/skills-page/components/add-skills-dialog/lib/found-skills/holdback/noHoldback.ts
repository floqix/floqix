import { Holdback } from './holdback.ts';

// Nothing holds the skill back, so it starts checked.
export class NoHoldback extends Holdback {
  override startsChecked() {
    return true;
  }
}
