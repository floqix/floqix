// A row of the + menu's list of skills (see SkillList): a group's heading
// (SkillListHeading) or a skill (SkillListSkill). key tells the same skill apart in two
// groups, such as Recently used and All skills.
export abstract class SkillListEntry {
  readonly key: string;

  constructor(key: string) {
    this.key = key;
  }
}
