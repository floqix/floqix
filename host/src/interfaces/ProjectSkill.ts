// A skill in a project's .claude/skills (see ProjectSkills): its folder's absolute path,
// what its SKILL.md says, as written, and its supporting files, the other files and
// folders in its folder, a folder's name ending in a slash, A to Z.
export interface ProjectSkill {
  folder: string;
  text: string;
  files: string[];
}
