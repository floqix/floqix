// Files for a test to write into a folder, each file's text by its path in the folder, with
// a slash between its parts, such as 'docs/notes.md'.
export interface FilesByPath {
  [path: string]: string;
}
