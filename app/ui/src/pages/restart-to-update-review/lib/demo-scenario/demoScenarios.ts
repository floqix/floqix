import type { DemoScenario } from './demoScenario';
import { FailsScenario } from './failsScenario';
import { InstallsScenario } from './installsScenario';
import { NewElectronScenario } from './newElectronScenario';

// Every DemoScenario. Each demo starts with INSTALLS.
export class DemoScenarios {
  static readonly INSTALLS: DemoScenario = new InstallsScenario();
  static readonly FAILS: DemoScenario = new FailsScenario();
  static readonly NEW_ELECTRON: DemoScenario = new NewElectronScenario();
}
