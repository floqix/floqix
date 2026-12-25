import { DemoSkills } from './demoSkills';
import type { DemoSkill } from './interfaces/DemoSkill';

// Which skill's details a demo has open after a click on skill's row: skill's, or none
// when they were already open.
export class DemoSelection {
  static toggled(current: DemoSkill | undefined, skill: DemoSkill) {
    return current && DemoSkills.keyOf(current) === DemoSkills.keyOf(skill) ? undefined : skill;
  }
}
