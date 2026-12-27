import { FolderColumn } from '../folderColumn.ts';
import type { ProjectListing } from '../ProjectListing.ts';
import { ProjectColumn } from './projectColumn.ts';

// The Projects page's Folder column, which sorts the projects by their folder's path, and
// which a narrow table leaves out (see FolderColumn).
export class ProjectFolderColumn extends ProjectColumn {
  readonly label = 'Folder';

  compare(a: ProjectListing, b: ProjectListing) {
    return a.project.path.localeCompare(b.project.path);
  }

  headerClasses(showsHosts: boolean) {
    return FolderColumn.cell(showsHosts);
  }
}
