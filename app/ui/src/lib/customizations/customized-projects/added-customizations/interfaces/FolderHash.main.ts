// The hash of what was in a folder (see FolderHashes), with the stamp that the folder had then, which
// it has for as long as nothing in it changes (see FolderFiles.stamp).
export interface FolderHash {
  stamp: string;
  hash: string;
}
