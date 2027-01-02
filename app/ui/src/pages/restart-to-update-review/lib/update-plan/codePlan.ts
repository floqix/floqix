import { RestartingView } from '../../components/RestartingView';
import { DemoScenarios } from '../demo-scenario/demoScenarios';
import type { DemoScene } from '../interfaces/DemoScene';
import type { DemoSetup } from '../interfaces/DemoSetup';
import { ScreenPlan } from './screenPlan';
import { UpdatePlan } from './updatePlan';

// The new version's code is in place before you select Restart to update, so all that's left is to close
// and open again. One that comes with a new Electron still takes the installer, which shows as
// ScreenPlan does.
export class CodePlan extends UpdatePlan {
  private static readonly WITH_INSTALLER = new ScreenPlan();

  override readonly scenarios = [DemoScenarios.INSTALLS, DemoScenarios.NEW_ELECTRON, DemoScenarios.FAILS];

  scenes(setup: DemoSetup): DemoScene[] {
    const { system, scenario } = setup;
    if (scenario.hasNewElectron) return CodePlan.WITH_INSTALLER.scenes(setup);

    const starting = system.restartOpensAfter - system.restartClosesAfter;
    const restarting: DemoScene[] = [
      { AppView: RestartingView, says: 'Floqix closes.', lasts: system.restartClosesAfter },
      { says: 'Floqix starts with its new code.', lasts: starting },
    ];
    if (!scenario.fails) return [...restarting, UpdatePlan.INSTALLED];
    return [...restarting, { says: "The new code didn't start, so Floqix starts with the old.", lasts: starting }, this.failed];
  }
}
