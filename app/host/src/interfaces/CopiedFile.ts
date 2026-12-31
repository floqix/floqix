// A file of a folder that the app copies to a project (see FolderCopy): its path in the
// folder, with a slash between its parts whatever the system (path), what it holds, in base64
// (data), and whether it's a program to run, such as a script (executable).
export interface CopiedFile {
  path: string;
  data: string;
  executable: boolean;
}
