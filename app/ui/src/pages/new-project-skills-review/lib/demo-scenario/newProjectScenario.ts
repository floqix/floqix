import { SampleLibrary } from '../library/sampleLibrary';
import { SampleProjects } from '../sampleProjects';
import { DemoScenario } from './demoScenario';

// New project, half filled in, with twelve skills to pick from.
export class NewProjectScenario extends DemoScenario {
  readonly label = 'New project';
  readonly library = SampleLibrary.FEW;
  readonly project = SampleProjects.NEW;
}
