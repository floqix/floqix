import type { LoadedCopies } from './LoadedCopies.main.ts';

// What the app keeps of what a claude started with by its project's switches (see
// SessionCustomizations), to tell whether one that starts now would have the same: the IDs of what
// was off (customizationsOff), the folders of the skills in your list (skillFolders), and the copies
// it was given to load (copies), left out while it still waits for them.
export interface KeptCustomizations {
  customizationsOff: string[];
  skillFolders: string[];
  copies?: LoadedCopies;
}
