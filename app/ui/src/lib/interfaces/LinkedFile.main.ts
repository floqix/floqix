// The file or folder a link points to: its absolute path, with any symbolic links on the
// way followed, and whether it's a folder.
export interface LinkedFile {
  path: string;
  isFolder: boolean;
}
