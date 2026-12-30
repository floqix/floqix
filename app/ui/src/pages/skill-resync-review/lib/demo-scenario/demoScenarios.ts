import { AllSynced } from './allSynced';
import type { DemoScenario } from './demoScenario';
import { ManyProjects } from './manyProjects';
import { NoProjects } from './noProjects';
import { SomeOutOfSync } from './someOutOfSync';

// Every DemoScenario, in the order they're offered over a demo, the first being where each demo
// starts.
export class DemoScenarios {
  static readonly FIRST: DemoScenario = new SomeOutOfSync();
  static readonly ALL: DemoScenario[] = [DemoScenarios.FIRST, new AllSynced(), new ManyProjects(), new NoProjects()];

  // The one called label, if any.
  static of(label: string) {
    return DemoScenarios.ALL.find((scenario) => scenario.label === label);
  }
}
