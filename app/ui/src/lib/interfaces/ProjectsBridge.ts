import type { FolderCheck, FolderChoice } from '../bridge.ts';

// Finding a project's folder, for its Folder field in New project and on the project's page (see
// ProjectFolderField.main.ts).
export interface ProjectsBridge {
  // Opens the system's folder picker, in start when it's a folder, and resolves with the
  // folder picked, if any (see FolderChoice).
  chooseFolder(start: string): Promise<FolderChoice>;
  // Whether text names a folder that's there (see FolderCheck).
  checkFolder(text: string): Promise<FolderCheck>;
  // Whether text names a folder that's there on the container or SSH host whose ID is
  // hostId, named hostName, which its host server says (see HostFolder).
  checkHostFolder(text: string, hostId: number, hostName: string): Promise<FolderCheck>;
}
