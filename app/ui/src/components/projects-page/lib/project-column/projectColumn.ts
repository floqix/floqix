import type { ProjectListing } from '../ProjectListing.ts';

// A column of the Projects page's table (see ProjectListings), each of which sorts it: the
// name in its header (label), which of two rows comes first by it (compare), and whether a
// first click on its header sorts it from A to Z (ascendingFirst). The page has one of each,
// in ProjectListings.COLUMNS.
export abstract class ProjectColumn {
  abstract readonly label: string;

  abstract compare(a: ProjectListing, b: ProjectListing): number;

  ascendingFirst() {
    return true;
  }

  // Whether the table has the column only while a project is on a host.
  needsHosts() {
    return false;
  }

  // The classes of its header, beside the Host column or not (showsHosts).
  headerClasses(_showsHosts: boolean) {
    return '';
  }
}
