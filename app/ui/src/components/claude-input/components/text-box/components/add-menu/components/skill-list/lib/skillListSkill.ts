import type { SessionSkill } from '../../../../../../../../../lib/bridge.ts';
import { SkillListEntry } from './skillListEntry.ts';

// A skill in the list of skills, which a click installs or uninstalls, unless Claude has it
// anyway (see SessionSkill).
export class SkillListSkill extends SkillListEntry {
  readonly skill: SessionSkill;

  constructor(key: string, skill: SessionSkill) {
    super(key);
    this.skill = skill;
  }

  // Whether it can be picked, given the session's skills, by folder (installed): one Claude has
  // anyway can't, unless it's installed too, for you to uninstall it.
  isPickable(installed: string[]) {
    return !SkillListSkill.isThereAnyway(this.skill) || installed.includes(this.skill.path);
  }

  // Whether Claude has skill in the session without its being installed there.
  static isThereAnyway(skill: SessionSkill) {
    return Boolean((skill.isOnInProject && !skill.isCopyMissing) || skill.always);
  }
}
