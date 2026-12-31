import type { ProjectSwitches } from '../../../../../../lib/projectSwitches.ts';
import type { SessionCopies } from '../sessionCopies.main.ts';

// What there is to know of a project, and of what you've added to Claude, as a claude is to start
// there (see SessionCustomizations).
export interface SessionCustomizationsOptions {
  // What's on in the project.
  switches: ProjectSwitches;
  // The folders of the skills in your list, in the order they were added.
  skillFolders: string[];
  // The copies in the project's .floqix folder that claude is to load.
  copies: SessionCopies;
}
