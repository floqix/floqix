import { PickWords } from '../../../../lib/pickWords';
import type { Library } from '../../../../lib/library/library';
import type { DemoProject } from '../../../../lib/interfaces/DemoProject';
import { StartingPoint } from './startingPoint';

// The project's own skills, before you change anything, in its settings.
export class AsItIsNow extends StartingPoint {
  readonly name = 'As it is now';
  readonly note: string;
  readonly picks: string[];
  readonly same = 'What the project has now.';
  readonly changed = '';

  constructor(project: DemoProject, library: Library) {
    super();
    this.picks = project.picks;
    this.note = PickWords.counts(library.withIds(new Set(project.picks)));
  }
}
