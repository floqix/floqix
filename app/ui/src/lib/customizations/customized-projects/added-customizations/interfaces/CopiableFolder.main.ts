import type { AddedFolder } from './AddedFolder.main.ts';

// The folder of a skill or a plugin of yours that Floqix can copy to a host, with the hash of the files
// in it, which tells this version of it from the others (see CopyVersion).
export interface CopiableFolder extends AddedFolder {
  hash: string;
}
