import type { DemoProject } from '../interfaces/DemoProject';
import type { DemoSkill } from '../interfaces/DemoSkill';
import type { SkillCopy } from '../interfaces/SkillCopy';
import { SampleProjects } from '../sampleProjects';
import { DemoScenario } from './demoScenario';
import { StartingCopies } from './startingCopies';

// Eight projects, one of them offline. code-review is out of sync in four, in each of the ways
// a copy can be, and two other skills in some.
export class SomeOutOfSync extends DemoScenario {
  readonly label = 'Some out of sync';

  // The projects where each of the other skills is out of sync, by the skill's name.
  private static readonly BEHIND = new Map([
    ['db-migrations', ['payments-api']],
    ['release-notes', ['storefront', 'infra']],
  ]);

  copiesOf(skill: DemoSkill) {
    return DemoScenario.inOrder(SampleProjects.FEW.map((project) => SomeOutOfSync.copyIn(project, skill)));
  }

  private static copyIn(project: DemoProject, skill: DemoSkill): SkillCopy {
    if (project.name === 'ml-training') return StartingCopies.offline(skill, project);
    if (skill.name === 'code-review') {
      if (project.name === 'storefront') return StartingCopies.older(skill, project, 1, 6);
      if (project.name === 'mobile-app') return StartingCopies.edited(skill, project);
      if (project.name === 'data-pipeline') return StartingCopies.older(skill, project, 2, 18);
      if (project.name === 'docs-site') return StartingCopies.none(project);
    }
    if (SomeOutOfSync.BEHIND.get(skill.name)?.includes(project.name)) return StartingCopies.older(skill, project, 1, 8);
    return StartingCopies.synced(skill, project);
  }
}
