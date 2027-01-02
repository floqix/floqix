import type { FileData } from './FileData.ts';

// A file of a folder that the app copies to a host (see FolderCopy), with whether it's a program to
// run, such as a script (executable).
export interface CopiedFile extends FileData {
  executable: boolean;
}
