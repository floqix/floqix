// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the skills in your list as the + menu lists them for a chat's session (see SkillList),
// each with whether Claude has it there anyway (see SessionSkill).
import type { SessionSkill, Skill } from '../../../../lib/bridge.ts';
import { SkillFolders } from '../../../../lib/skill-folders/skillFolders.main.ts';
import type { SkillsInSessionOptions } from './SkillsInSessionOptions.main.ts';

export class SkillsInSession {
  // Those of skills whose folders are still there, for a session as options says.
  static of(skills: Skill[], options: SkillsInSessionOptions): SessionSkill[] {
    return skills.filter((skill) => !skill.missing).map(({ path: folder, name, description }) => ({ path: folder, name, description, ...SkillsInSession.presence(folder, options) }));
  }

  // Whether Claude has the skill in folder in the session anyway. In a project, that goes by its
  // switches, as one that's off there is hidden from Claude even when it's a personal skill (see
  // SessionCustomizations.settings), and by whether one that's on could be copied there.
  private static presence(folder: string, { folder: sessionFolder, customizations }: SkillsInSessionOptions) {
    if (customizations) return { isOnInProject: customizations.isOn(folder), ...(customizations.isCopyMissing(folder) && { isCopyMissing: true }) };
    const always = sessionFolder === undefined ? undefined : SkillFolders.alwaysOnIn(folder, sessionFolder);
    return always ? { always } : {};
  }
}
