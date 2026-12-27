import type { NamedHost } from './NamedHost.ts';
import type { Numbered } from './Numbered.ts';

// The host a project's folder is on, as New project and Project settings take it: its ID,
// which the app asks that host whether the folder is there by, with its name and how the app
// reaches it (see NamedHost and ProjectFolders).
export interface FolderHost extends NamedHost, Numbered {}
