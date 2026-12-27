import type { ProjectListing } from '../ProjectListing.ts';
import { ProjectColumn } from './projectColumn.ts';

// The Projects page's Name column, which sorts the projects by name.
export class ProjectNameColumn extends ProjectColumn {
  readonly label = 'Name';

  compare(a: ProjectListing, b: ProjectListing) {
    return a.project.name.localeCompare(b.project.name);
  }
}
