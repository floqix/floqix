import type { ProjectFolderSettings } from './ProjectFolderSettings.ts';

// What New project makes a project from (see NewProjectDialog): its settings and folder,
// and the ID of the host it's on (hostId), left out for the local machine, as in Project.
export interface NewProject extends ProjectFolderSettings {
  hostId?: number;
}
