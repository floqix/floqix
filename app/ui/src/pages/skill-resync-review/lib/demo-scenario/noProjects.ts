import type { SkillCopy } from '../interfaces/SkillCopy';
import { DemoScenario } from './demoScenario';

// No projects yet, as when you've just installed the app, so there's nowhere to copy to.
export class NoProjects extends DemoScenario {
  readonly label = 'No projects';

  copiesOf(): SkillCopy[] {
    return [];
  }
}
