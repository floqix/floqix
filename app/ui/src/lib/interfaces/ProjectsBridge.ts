import type { FolderCheck } from '../bridge.ts';

// Finding a project's folder, for its Folder field in New project and Project settings (see
// ProjectFolderField.main.ts).
export interface ProjectsBridge {
  // Opens the system's folder picker, in start when it's a folder, and resolves with the
  // folder picked, or null.
  chooseFolder(start: string): Promise<string | null>;
  // Whether text names a folder that's there (see FolderCheck).
  checkFolder(text: string): Promise<FolderCheck>;
  // Whether text names a folder that's there on the container or SSH host whose ID is
  // hostId, named hostName, which its host server says (see HostFolder).
  checkHostFolder(text: string, hostId: number, hostName: string): Promise<FolderCheck>;
}
