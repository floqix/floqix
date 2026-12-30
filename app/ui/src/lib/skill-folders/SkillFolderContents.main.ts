// What a skill's folder holds, as it was read (see SkillFolders): its absolute path
// (folder), what its SKILL.md says, as written (text), and its supporting files, the other
// files and folders in it, A to Z, a folder's name ending in a slash (files).
export interface SkillFolderContents {
  folder: string;
  text: string;
  files: string[];
}
