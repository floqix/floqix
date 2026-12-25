// A file of a skill's folder, as the app copies it to a host: its path in the folder, with
// a slash between the parts whatever the system (path), what's in it, in base64 (data),
// and whether it's a program to run, such as a script (executable).
export interface SkillFile {
  path: string;
  data: string;
  executable: boolean;
}
