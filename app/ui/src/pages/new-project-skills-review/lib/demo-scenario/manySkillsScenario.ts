import { SampleLibrary } from '../library/sampleLibrary';
import { SampleProjects } from '../sampleProjects';
import { DemoScenario } from './demoScenario';

// New project, with forty skills to pick from.
export class ManySkillsScenario extends DemoScenario {
  readonly label = '40 skills';
  readonly library = SampleLibrary.MANY;
  readonly project = SampleProjects.NEW_FROM_MANY;
}
