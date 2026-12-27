import type { ProjectSkill } from '../../../../host/src/interfaces/ProjectSkill.ts';

// A host's client that reads the skills in a project's own .claude/skills there (see
// HostClient): what the Skills page's ProjectSkillsReader needs of a project's host.
export interface ProjectSkillsHost {
  projectSkills(folder: string): Promise<ProjectSkill[]>;
}
