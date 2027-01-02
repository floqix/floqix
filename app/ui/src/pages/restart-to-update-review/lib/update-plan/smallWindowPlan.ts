import { FailedWindow } from '../../components/FailedWindow';
import { RestartingView } from '../../components/RestartingView';
import { UpdatingWindow } from '../../components/UpdatingWindow';
import type { DemoScene } from '../interfaces/DemoScene';
import type { DemoSetup } from '../interfaces/DemoSetup';
import { UpdatePlan } from './updatePlan';

// A small window, which a copy of Floqix shows from before Floqix closes until the new version is open.
export class SmallWindowPlan extends UpdatePlan {
  scenes({ system, scenario }: DemoSetup): DemoScene[] {
    const closing: DemoScene[] = [
      { AppView: RestartingView, says: 'A copy of Floqix starts, to show the small window.', lasts: system.smallWindowAfter },
      { AppView: RestartingView, OtherWindow: UpdatingWindow, says: system.beforeItCloses, lasts: system.closesAfter },
    ];
    if (scenario.fails && !system.closesToInstall) return [...closing, this.failed];

    const closed: DemoScene = {
      OtherWindow: UpdatingWindow,
      says: 'The small window stays until the new version is open.',
      lasts: system.opensAfter - system.closesAfter,
    };
    if (!scenario.fails) return [...closing, closed, UpdatePlan.INSTALLED];
    if (system.reopensAfterFailure) return [...closing, closed, this.failed];
    return [...closing, closed, { OtherWindow: FailedWindow, says: 'The install failed. The small window says so, and can open Floqix.' }];
  }
}
