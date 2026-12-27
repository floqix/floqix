import type { Skill } from '@/lib/bridge';
import { SkillScope } from '@/components/skills-page/lib/skill-scope/skillScope';

// A skill in a project's .claude/skills, which Claude loads in sessions in that project.
export class ProjectSkillScope extends SkillScope {
  readonly text = 'project';

  whereClaudeLoadsIt(skill: Skill) {
    return `Claude loads it in sessions in ${skill.place}, from that project's .claude/skills.`;
  }
}
