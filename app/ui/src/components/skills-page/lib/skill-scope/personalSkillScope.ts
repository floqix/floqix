import { SkillScope } from '@/components/skills-page/lib/skill-scope/skillScope';

// A skill in your personal skills, which Claude loads in every session.
export class PersonalSkillScope extends SkillScope {
  readonly text = 'personal';

  whereClaudeLoadsIt() {
    return "Claude loads it in every session, as it's in your personal skills.";
  }
}
