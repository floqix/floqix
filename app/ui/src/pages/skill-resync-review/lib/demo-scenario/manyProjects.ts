import type { DemoProject } from '../interfaces/DemoProject';
import type { DemoSkill } from '../interfaces/DemoSkill';
import type { SkillCopy } from '../interfaces/SkillCopy';
import { SampleProjects } from '../sampleProjects';
import { DemoScenario } from './demoScenario';
import { StartingCopies } from './startingCopies';

// 24 projects, two of them offline. code-review is out of sync in nine, and the other skills in
// none.
export class ManyProjects extends DemoScenario {
  readonly label = '24 projects';

  private static readonly OLDER = ['storefront', 'admin-console', 'audit-log', 'billing', 'recommendations'];
  private static readonly OLDEST = ['data-pipeline', 'support-bot'];

  copiesOf(skill: DemoSkill) {
    return DemoScenario.inOrder(SampleProjects.MANY.map((project) => ManyProjects.copyIn(project, skill)));
  }

  private static copyIn(project: DemoProject, skill: DemoSkill): SkillCopy {
    if (project.host.name === 'gpu-box') return StartingCopies.offline(skill, project);
    if (skill.name !== 'code-review') return StartingCopies.synced(skill, project);
    if (ManyProjects.OLDER.includes(project.name)) return StartingCopies.older(skill, project, 1, 6);
    if (ManyProjects.OLDEST.includes(project.name)) return StartingCopies.older(skill, project, 2, 18);
    if (project.name === 'mobile-app') return StartingCopies.edited(skill, project);
    if (project.name === 'docs-site') return StartingCopies.none(project);
    return StartingCopies.synced(skill, project);
  }
}
