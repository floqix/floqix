import type { CopiesToLoad } from '../../../../../../../../host/src/interfaces/CopiesToLoad.ts';
import type { ProjectSwitches } from '../../../../../../lib/projectSwitches.ts';

// What there is to know of a project, and of what you've added to Claude, as a claude is to start
// there (see SessionCustomizations).
export interface SessionCustomizationsOptions {
  // What's on in the project.
  switches: ProjectSwitches;
  // The folders of the skills in your list, in the order they were added.
  skillFolders: string[];
  // Has the project's .floqix folder ready for a claude, and resolves with the copies there for it
  // to load. It never rejects.
  load: () => Promise<CopiesToLoad>;
}
