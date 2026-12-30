import { PickWords } from '../../../../lib/pickWords';
import type { Library } from '../../../../lib/library/library';
import type { DemoProject } from '../../../../lib/interfaces/DemoProject';
import { StartingPoint } from './startingPoint';

// The skills of another of your projects, as they are now, with no link kept to it.
export class LikeProject extends StartingPoint {
  readonly name: string;
  readonly note: string;
  readonly picks: string[];
  readonly same: string;
  readonly changed: string;

  constructor(project: DemoProject, library: Library) {
    super();
    this.name = project.name;
    this.picks = project.picks;
    this.note = PickWords.counts(library.withIds(new Set(project.picks)));
    this.same = `The same as ${project.name} has now. What you change later in one stays in that one.`;
    this.changed = `Not the same as ${project.name} anymore.`;
  }
}
