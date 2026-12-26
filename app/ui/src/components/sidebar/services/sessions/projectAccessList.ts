// What you've let the sessions in one project read in another (see ProjectAccess), once some
// projects have gone. Its test runs it in Node, which finds our files by their paths, with .ts.
import type { Project, ProjectAccess } from '../../../../lib/bridge.ts';

export class ProjectAccessList {
  // Those of all whose two projects are both among projects, or none, as one goes with
  // either: the same list when that's all of them.
  static among(all: ProjectAccess[], projects: Project[]) {
    const isThere = (id: number | null) => id === null || projects.some((project) => project.id === id);
    const left = all.filter(({ readerId, projectId }) => isThere(readerId) && isThere(projectId));
    return left.length === all.length ? all : left;
  }
}
