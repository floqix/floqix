import type { DemoScenario } from './demoScenario';
import { ManySkillsScenario } from './manySkillsScenario';
import { NewProjectScenario } from './newProjectScenario';
import { NoSkillsScenario } from './noSkillsScenario';
import { OfflineHostScenario } from './offlineHostScenario';
import { SettingsScenario } from './settingsScenario';

// Every DemoScenario, in the order they're offered over a demo, the first being where each demo
// starts.
export class DemoScenarios {
  static readonly FIRST: DemoScenario = new NewProjectScenario();
  static readonly ALL: DemoScenario[] = [DemoScenarios.FIRST, new SettingsScenario(), new ManySkillsScenario(), new NoSkillsScenario(), new OfflineHostScenario()];

  // The one called label, if any.
  static of(label: string) {
    return DemoScenarios.ALL.find((scenario) => scenario.label === label);
  }
}
