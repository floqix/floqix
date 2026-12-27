import type { FolderHost } from './FolderHost.ts';

// The host a project is on, as its settings know it (see ProjectSettingsDialog): its ID too,
// which the app checks its folder there by, as Host has it.
export interface ProjectHost extends FolderHost {
  id: number;
}
