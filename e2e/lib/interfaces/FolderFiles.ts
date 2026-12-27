// The files a test puts in a folder, such as a project's: each one's text, by its path in the
// folder, with / between its folders.
export interface FolderFiles {
  [path: string]: string;
}
