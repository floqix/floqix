import type { ProjectListing } from '../ProjectListing.ts';
import { ProjectColumn } from './projectColumn.ts';

// The Projects page's Last active column, which sorts the projects by when you last sent a
// message in one of their sessions, those you never have first, and which a first click
// sorts from the latest.
export class LastActiveColumn extends ProjectColumn {
  readonly label = 'Last active';

  compare(a: ProjectListing, b: ProjectListing) {
    return (a.lastActiveAt ?? 0) - (b.lastActiveAt ?? 0);
  }

  ascendingFirst() {
    return false;
  }
}
