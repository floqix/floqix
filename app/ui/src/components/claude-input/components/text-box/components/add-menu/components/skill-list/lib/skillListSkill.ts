import type { SessionSkill } from '../../../../../../../../../lib/bridge.ts';
import { SkillListEntry } from './skillListEntry.ts';

// A skill in the list of skills, which a click installs or uninstalls, unless Claude has it
// anyway (see SessionSkill.always).
export class SkillListSkill extends SkillListEntry {
  readonly skill: SessionSkill;

  constructor(key: string, skill: SessionSkill) {
    super(key);
    this.skill = skill;
  }

  // Whether it can be picked: one Claude has anyway can't.
  isPickable() {
    return !this.skill.always;
  }
}
