import type { SkillScope } from '@/components/skills-page/lib/skill-scope/skillScope';
import { PersonalSkillScope } from '@/components/skills-page/lib/skill-scope/personalSkillScope';
import { ProjectSkillScope } from '@/components/skills-page/lib/skill-scope/projectSkillScope';
import { OtherSkillScope } from '@/components/skills-page/lib/skill-scope/otherSkillScope';
import { SystemSkillScope } from '@/components/skills-page/lib/skill-scope/systemSkillScope';

// Every SkillScope, in order, and the one a Skill's scope names.
export class SkillScopes {
  // What text that names none of them is taken as: a skill in any other folder, as the page took it.
  private static readonly FALLBACK = new OtherSkillScope();

  // Every value, in order.
  static readonly ALL: SkillScope[] = [new PersonalSkillScope(), new ProjectSkillScope(), SkillScopes.FALLBACK, new SystemSkillScope()];

  // The value whose text is text, or FALLBACK for text that names none.
  static of(text: string): SkillScope {
    return SkillScopes.ALL.find((each) => each.text === text) ?? SkillScopes.FALLBACK;
  }
}
