// The text of each of a folder's files, by its path in the folder, with slashes: such as a
// plugin's, for the host server to start a claude on a host with (see AppPlugin.files), or the
// files a test writes.
export interface FileTexts {
  [path: string]: string;
}
