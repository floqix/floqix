import type { FolderCheck } from '../bridge.ts';

// Finding a project's folder, for the New project dialog (see NewProjectDialog.main.ts).
export interface ProjectsBridge {
  // Opens the system's folder picker, in start when it's a folder, and resolves with the
  // folder picked, or null.
  chooseFolder(start: string): Promise<string | null>;
  // Whether text names a folder that's there (see FolderCheck).
  checkFolder(text: string): Promise<FolderCheck>;
}
