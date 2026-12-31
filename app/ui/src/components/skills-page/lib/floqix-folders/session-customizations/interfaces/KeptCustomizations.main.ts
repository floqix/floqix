// What the app keeps of what a claude started with by its project's switches (see
// SessionCustomizations), to tell whether one that starts now would have the same: the IDs of what
// was off (customizationsOff), and the folders of the skills in your list (skillFolders).
export interface KeptCustomizations {
  customizationsOff: string[];
  skillFolders: string[];
}
