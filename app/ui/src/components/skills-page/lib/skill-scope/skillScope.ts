import type { Skill } from '@/lib/bridge';

// Where a skill's folder is, which says where Claude loads it, as the Skills page reads a
// Skill's scope (see Skill): your personal skills (PersonalSkillScope), a project's
// .claude/skills (ProjectSkillScope), any other folder (OtherSkillScope), or the app's own
// plugin (SystemSkillScope). SkillScopes turns a scope's text into its value.
export abstract class SkillScope {
  // The scope as a Skill's scope has it, such as personal.
  abstract readonly text: string;

  // What Claude does with skill, by where its folder is, as its details say it.
  abstract whereClaudeLoadsIt(skill: Skill): string;
}
