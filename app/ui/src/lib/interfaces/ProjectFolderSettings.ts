import type { ProjectSettings } from './ProjectSettings.ts';

// A project's settings as Project settings shows them: what you can change there (see
// ProjectSettings), and its folder (path), which it shows but you can't change, as it's set
// only as the project is made.
export interface ProjectFolderSettings extends ProjectSettings {
  path: string;
}
