import { CustomizationKind } from './customizationKind';

// Skills, those you've added on the Skills page.
export class SkillKind extends CustomizationKind {
  readonly title = 'Skills';
  readonly one = 'skill';
  readonly none = "No skills yet. Add some on the Skills page, and they'll be here to pick.";
}
