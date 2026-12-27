import type { ProjectListing } from '../ProjectListing.ts';
import { ProjectColumn } from './projectColumn.ts';

// The Projects page's Host column, which sorts the projects by the name of the host they're
// on, with the local machine's first, as in the sidebar. The table has it only while a
// project is on a host, as it would say Local machine in every row.
export class ProjectHostColumn extends ProjectColumn {
  readonly label = 'Host';

  compare(a: ProjectListing, b: ProjectListing) {
    return (a.host?.name ?? '').localeCompare(b.host?.name ?? '');
  }

  needsHosts() {
    return true;
  }
}
