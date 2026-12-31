import type { ProjectSwitches } from '../../../../lib/projectSwitches.ts';
import type { ProjectFloqixFolder } from './projectFloqixFolder.main.ts';

// One of your projects, as FloqixFolders keeps it: its ID, its .floqix folder, which any other project
// in the same folder has too, and what's on in it (switches).
export interface KeptProject {
  id: number;
  folder: ProjectFloqixFolder;
  switches: ProjectSwitches;
}
