import type { ProjectSkill } from '../../../../../../host/src/interfaces/ProjectSkill.ts';

// What the Skills page asks of a project's host for its skills (see ProjectSkillsReader):
// those in a project's folder there, as HostClient reads them. A host the app doesn't have
// has nothing ({}).
export interface SkillsHost {
  projectSkills?(folder: string): Promise<ProjectSkill[]>;
}
