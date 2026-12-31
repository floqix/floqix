// A skill on the Skills page as the + menu lists it for a chat's session (see SkillList):
// its folder (path), its name and what it's for. One that Claude has in that session anyway
// needn't be installed there. In a session in a project, that's one that's on in the project
// (isOnInProject, false for one that's off; see ProjectSwitches), unless it couldn't be copied there,
// as when it's too large (isCopyMissing). In any other, it's one that Claude Code finds there
// by itself (always), as one of your personal skills (personal), or one in the .claude/skills of the
// session's folder (project) (see alwaysOnIn in skillFolders.main.ts).
export interface SessionSkill {
  path: string;
  name: string;
  description: string;
  isOnInProject?: boolean;
  isCopyMissing?: boolean;
  always?: string;
}
