import type { CustomizationVersions } from './CustomizationVersions.main.ts';

// What the app keeps of what a claude started with by its project's switches (see
// SessionCustomizations), to tell whether one that starts now would have the same: the IDs of what
// was off (customizationsOff), and the folders of the skills in your list (skillFolders). What it was
// given of yours is there too, on the local machine as the folders of the skills (givenSkills), and on
// a host as the version of each (versions), which is left out while claude still waits for it.
export interface KeptCustomizations {
  customizationsOff: string[];
  skillFolders: string[];
  givenSkills?: string[];
  versions?: CustomizationVersions;
}
