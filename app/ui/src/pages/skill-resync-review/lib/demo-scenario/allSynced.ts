import type { DemoSkill } from '../interfaces/DemoSkill';
import { SampleProjects } from '../sampleProjects';
import { DemoScenario } from './demoScenario';
import { StartingCopies } from './startingCopies';

// Eight projects, every one of them synced and online.
export class AllSynced extends DemoScenario {
  readonly label = 'All synced';

  copiesOf(skill: DemoSkill) {
    return SampleProjects.FEW.map((project) => StartingCopies.synced(skill, project));
  }
}
