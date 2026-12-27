import { SkillScope } from '@/components/skills-page/lib/skill-scope/skillScope';

// A skill in any other folder, which Claude doesn't load skills from, so it's installed in
// a session from the + menu.
export class OtherSkillScope extends SkillScope {
  readonly text = 'other';

  whereClaudeLoadsIt() {
    return 'Claude loads it in each session you install it in, from the + menu under the text box.';
  }
}
