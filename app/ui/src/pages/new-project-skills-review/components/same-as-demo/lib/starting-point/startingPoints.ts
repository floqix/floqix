import type { DemoProject } from '../../../../lib/interfaces/DemoProject';
import type { Library } from '../../../../lib/library/library';
import { SampleProjects } from '../../../../lib/sampleProjects';
import { AsItIsNow } from './asItIsNow';
import { EverythingThere } from './everythingThere';
import { LikeProject } from './likeProject';
import { NothingYet } from './nothingYet';
import type { StartingPoint } from './startingPoint';

// Every StartingPoint that there is for project, whose skills come from library, the first being the
// one that's picked as the page opens: for a new one (isNew), the project you made last, and in
// Project settings, the project as it is.
export class StartingPoints {
  static of(project: DemoProject, library: Library, isNew: boolean): StartingPoint[] {
    const others = SampleProjects.OTHERS.filter((other) => other.name !== project.name).map((other) => new LikeProject(other, library));
    return [...(isNew ? [] : [new AsItIsNow(project, library)]), ...others, new NothingYet(), new EverythingThere(library)];
  }
}
