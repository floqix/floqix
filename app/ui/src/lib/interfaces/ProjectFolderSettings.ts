import type { ProjectSettings } from './ProjectSettings.ts';

// What a project's settings show and save (see ProjectSettingsDialog): its name and limit,
// with the folder its sessions start in (path), as in Project.
export interface ProjectFolderSettings extends ProjectSettings {
  path: string;
}
