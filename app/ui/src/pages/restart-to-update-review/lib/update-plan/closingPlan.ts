import type { ComponentType } from 'react';
import { InstallerWindow } from '../../components/InstallerWindow';
import type { DemoScene } from '../interfaces/DemoScene';
import type { DemoSetup } from '../interfaces/DemoSetup';
import type { SceneProps } from '../interfaces/SceneProps';
import { UpdatePlan } from './updatePlan';

// An option that changes only what Floqix's own window shows until it closes (ButtonPlan and
// ScreenPlan). From then until the new version opens, the installer's window is all there can be.
export abstract class ClosingPlan extends UpdatePlan {
  override readonly leavesRoomForInstaller = true;

  // What the window shows until it closes, and how many seconds Floqix waits for you to read it before
  // it restarts.
  protected abstract readonly AppView: ComponentType<SceneProps>;
  protected abstract readonly readingTime: number;

  scenes({ system, scenario, installerWindow }: DemoSetup): DemoScene[] {
    const closing: DemoScene = { AppView: this.AppView, says: system.beforeItCloses, lasts: this.readingTime + system.closesAfter };
    if (scenario.fails && !system.closesToInstall) return [closing, this.failed];

    const installerUntil = installerWindow ? system.installerWindowUntil : undefined;
    const closed: DemoScene[] =
      installerUntil === undefined
        ? [{ says: system.onceItCloses, lasts: system.opensAfter - system.closesAfter }]
        : [
            { OtherWindow: InstallerWindow, says: 'The installer shows its own window as it replaces Floqix.', lasts: installerUntil - system.closesAfter },
            { says: 'The new version starts, with nothing on screen.', lasts: system.opensAfter - installerUntil },
          ];
    if (!scenario.fails) return [closing, ...closed, UpdatePlan.INSTALLED];
    if (system.reopensAfterFailure) return [closing, ...closed, this.failed];
    return [closing, closed[0], { says: 'The install failed, and Floqix stays closed. Open it from its icon.' }];
  }
}
