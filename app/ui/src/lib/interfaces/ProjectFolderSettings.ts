import type { ProjectSettings } from './ProjectSettings.ts';

// A project's settings, with the folder it's in (path), which its settings show but don't
// change, as in Project.
export interface ProjectFolderSettings extends ProjectSettings {
  path: string;
}
