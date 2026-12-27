import type { ProjectFolderSettings } from './ProjectFolderSettings.ts';

// A project as you add it in New project, before it's one (see Project): its settings and
// folder (see ProjectFolderSettings), and the ID of the host it's on (hostId), or undefined
// for the local machine.
export interface NewProject extends ProjectFolderSettings {
  hostId?: number;
}
