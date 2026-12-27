import type { ProjectSettings } from './ProjectSettings.ts';

// What Project settings saves (see ProjectSettingsDialog): a project's settings, with the
// folder its sessions start in (path), as in Project.
export interface ProjectFolderSettings extends ProjectSettings {
  path: string;
}
