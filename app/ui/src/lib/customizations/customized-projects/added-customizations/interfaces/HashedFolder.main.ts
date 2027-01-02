import type { AddedFolder } from './AddedFolder.main.ts';

// The folder of a skill or a plugin of yours once Floqix has read it: with the hash of the files in it, or
// with why it can't copy them to a host (problem).
export interface HashedFolder extends AddedFolder {
  hash?: string;
  problem?: string;
}
