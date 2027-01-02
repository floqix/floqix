import { FailedView } from '../../components/FailedView';
import { InstalledView } from '../../components/InstalledView';
import { ReadyView } from '../../components/ReadyView';
import type { DemoScenario } from '../demo-scenario/demoScenario';
import { DemoScenarios } from '../demo-scenario/demoScenarios';
import { DemoVersions } from '../demoVersions';
import type { DemoScene } from '../interfaces/DemoScene';
import type { DemoSetup } from '../interfaces/DemoSetup';

// What an option has on screen from Restart to update on. Each option has a class that extends this:
// ButtonPlan, ScreenPlan, SmallWindowPlan and CodePlan. They all start from Floqix with the new version
// ready to install, and end with the version that's open saying what came of it.
export abstract class UpdatePlan {
  protected static readonly INSTALLED: DemoScene = { AppView: InstalledView, says: `Floqix ${DemoVersions.NEW} is open.` };

  readonly ready: DemoScene = { AppView: ReadyView, says: 'Select Restart to update, and the rest plays at real speed.' };
  readonly failed: DemoScene = { AppView: FailedView, says: `Floqix ${DemoVersions.OLD} is still installed, and says what went wrong.` };

  // What can come of the update, to pick from over the demo.
  readonly scenarios: DemoScenario[] = [DemoScenarios.INSTALLS, DemoScenarios.FAILS];

  // Whether the banner says how long restarting takes before you select it.
  readonly saysHowLong: boolean = false;

  // Whether the installer could show its own window, where there is one, which you pick over the demo.
  readonly leavesRoomForInstaller: boolean = false;

  // The scenes after Restart to update, one after another, the last of which stays.
  abstract scenes(setup: DemoSetup): DemoScene[];
}
