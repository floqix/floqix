import type { ProjectSettings } from './ProjectSettings.ts';

// A project as you add it in New project, before it's one (see Project): its settings, with
// its folder (see ProjectSettings), and the ID of the host it's on (hostId), or undefined
// for the local machine.
export interface NewProject extends ProjectSettings {
  hostId?: number;
}
