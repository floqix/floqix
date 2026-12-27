// The host a project's folder is on, as its Folder field knows it (see ProjectFolderField):
// its name, and linux for an SSH host, left out for a container, as Host has them.
export interface FolderHost {
  name: string;
  linux?: { user: string; port: number };
}
