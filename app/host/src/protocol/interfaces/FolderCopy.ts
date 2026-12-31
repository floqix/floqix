import type { CopiedFile } from './CopiedFile.ts';

// A copy of a skill's or a plugin's folder, for a project's .floqix folder (see FloqixFolder):
// what the copy is called there, which is the skill's folder's name or the plugin's ID, and
// its files.
export interface FolderCopy {
  name: string;
  files: CopiedFile[];
}
