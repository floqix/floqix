import type { SkillScope } from '../bridge.ts';

// A skill: a folder with a SKILL.md in it (see skillFolders.main.ts). path is its
// folder's absolute path; name is the name its SKILL.md gives, or else the folder's;
// description is what its SKILL.md says it's for, or ''; instructions is the rest of
// its SKILL.md; files are its supporting files, the other files and folders in its
// folder, a folder's name ending in a slash; scope is where it is (see SkillScope), and
// place what the Skills page calls that: Personal, the project's name, the folder it's
// in, or, for a system skill, Comes with Floqix. projectId is the project whose
// .claude/skills it was read from, for a project skill the page lists by itself (see
// ProjectSkillsReader), whose path is on that project's host. missing is set when its
// folder or its SKILL.md is gone.
export interface Skill {
  path: string;
  name: string;
  description: string;
  instructions: string;
  files: string[];
  scope: SkillScope;
  place: string;
  projectId?: number;
  missing?: boolean;
}
