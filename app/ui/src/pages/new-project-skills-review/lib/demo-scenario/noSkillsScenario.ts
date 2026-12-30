import { SampleLibrary } from '../library/sampleLibrary';
import { SampleProjects } from '../sampleProjects';
import { DemoScenario } from './demoScenario';

// New project, with nothing on the Skills page yet, as when you've just installed the app.
export class NoSkillsScenario extends DemoScenario {
  readonly label = 'No skills yet';
  readonly library = SampleLibrary.NONE;
  readonly project = { ...SampleProjects.NEW, picks: [] };
}
