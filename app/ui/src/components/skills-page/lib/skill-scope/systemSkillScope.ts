import { SkillScope } from '@/components/skills-page/lib/skill-scope/skillScope';

// A system skill, in the app's own plugin, which comes with the app and is in every
// session (see AppPlugin in appPlugin.main.ts).
export class SystemSkillScope extends SkillScope {
  readonly text = 'system';

  whereClaudeLoadsIt() {
    return 'Claude loads it in every session, as it comes with Floqix.';
  }
}
