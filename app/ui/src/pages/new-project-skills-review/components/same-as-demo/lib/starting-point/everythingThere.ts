import { PickWords } from '../../../../lib/pickWords';
import type { Library } from '../../../../lib/library/library';
import { StartingPoint } from './startingPoint';

// Everything on the Skills page, as it is now.
export class EverythingThere extends StartingPoint {
  readonly name = 'Everything';
  readonly note: string;
  readonly picks: string[];
  readonly same = "Everything on the Skills page now. What you add there later isn't picked here by itself.";
  readonly changed = 'Not everything anymore.';

  constructor(library: Library) {
    super();
    this.picks = library.pickable().map((item) => item.id);
    this.note = PickWords.counts(library.pickable());
  }
}
