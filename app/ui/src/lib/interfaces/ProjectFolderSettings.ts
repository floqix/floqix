import type { ProjectSettings } from './ProjectSettings.ts';

// What a project's settings show and save (see ProjectSettingsDialog): its name and limit,
// with the folder its sessions start in (path), as in Project. As they save another folder,
// folderGone says whether the one the project had isn't there any more, as when you've
// moved it.
export interface ProjectFolderSettings extends ProjectSettings {
  path: string;
  folderGone?: boolean;
}
