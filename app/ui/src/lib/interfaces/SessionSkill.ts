// A skill on the Skills page as the + menu lists it for a chat's session (see SkillList):
// its folder (path), its name and what it's for, and why Claude loads it in that session
// anyway, so it needn't be installed there (always): it's one of your personal skills
// (personal), or the project's own (project) (see alwaysOnIn in skillFolders.main.ts).
export interface SessionSkill {
  path: string;
  name: string;
  description: string;
  always?: string;
}
