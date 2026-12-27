import { SkillListEntry } from './skillListEntry.ts';

// A group's heading in the list of skills, such as Recently used (label).
export class SkillListHeading extends SkillListEntry {
  readonly label: string;

  constructor(key: string, label: string) {
    super(key);
    this.label = label;
  }
}
