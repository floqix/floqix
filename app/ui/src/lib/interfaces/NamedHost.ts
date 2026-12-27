import type { HostAccess } from './HostAccess.ts';

// A host by its name, with how the app reaches it (see HostAccess). A project's Folder field
// takes this, for the folder it suggests there and the words it says the host in (see
// ProjectFolderField).
export interface NamedHost extends HostAccess {
  name: string;
}
